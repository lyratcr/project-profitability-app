# App Design — Project Real Profitability (Fabric App)

> Project knowledge file. Draft 2026-11-03, for agreement with Ion and Adan. Every number comes from an `_app` measure (`03_measure_review.md` § 3) or a model column. The app formats and lays out; it doesn't calculate KPIs.

## 1. Audiences and what each needs

| Audience | Question they bring | Main pages |
|---|---|---|
| CFO (Adan, first requester) and executives | Where is the effort going, how many people do we have, what revenue does each FTE produce, how much moves between countries and areas? | P1–P5 |
| Area directors (L1/L2) | My area's people, effort, cross-charges and yield | P1–P5 filtered to their L1/L2 |
| Project Managers | Is my project on plan this week, who logged what, what must be fixed **before Monday's approval closes**? | P6 |

## 2. Global elements

- **Look and feel:** the Auxis Dashboards design system in `design-system/` (read its `CLAUDE.md` and `README.md`): tokens only, `ax-` components (AppShell, PageTabs, Slicer, KpiCard, ChartCard, DataTable, StatusBadge), one spotlight KPI and one accent bar per page, light and dark.
- **Top bar:** app name, page tabs, "Data through" from `[Last Synerion Date_app]` (hours) and `[Last Revenue Date_app]` (revenue), and model refresh from `[Last Refresh Date]`. If the Synerion date is earlier than the Saturday that ends the last complete Sunday–Saturday week, show a warning: "Hours are not current: last day loaded is …".
- **Signed-in user** (PM app, top right): the Auxis `ax-avatar` circle with the user's name and UKG job title next to it (`app_user_profile_app`, 2026-11-16). Since 2026-12-09 the circle shows the employee's photo (`hr.employee_photos`, loaded by Alejandro: 96x96, a base64 `data:image` URI, `08` § 27) when the user has one; otherwise, while it loads, or if it fails, the initials. Each user can read only their own photo (both roles filter `employee_photos_app` to the viewer). Photos are HR data: no other page shows them.
- **Seasonal header** (PM app, Ion, 2026-12-08): on dated seasons the top bar gets small decorations, picked from the viewer's **local date** (like the week windows, never the service's UTC clock). Decoration only: no number, text or logo changes (the Auxis logo is never altered), and the decorations are hidden from screen readers. Seasons live in `pm-app/src/lib/season.ts` (`SEASONS`), decorations in `pm-app/src/components/season-decor.component.tsx`, styles under `.ax-season-*` in `pm-app/src/global.css`. A new season adds a row here, an entry in `SEASONS` and its decoration.

| Season | Dates (both included, every year) | Decoration | Status |
|---|---|---|---|
| Christmas | December 1 – January 6 | Snowflake before the app name, a layer of snow resting on it (mockup version 2) whose corners end in small rounded drops that hang over each end, with drips where they can't blend into a letter: one in each space between words and one on the lowercase "m" of Performance (Ion, 2026-12-08), a Santa hat on the right of the user circle. The snow is white with a very thin blue-grey outline so its edge and drips stand out; on the light theme a soft blue glow, like the page's blue background orb, sits behind the app name so the white snow reads; the bar keeps its usual colour. The app name is hidden on phones, so there only the hat shows | Built 2026-12-08 |

- **Global filters → DAX:**

| Filter | Column | Default |
|---|---|---|
| Period | `dim_calendar[date]` range (month, quarter, YTD, custom) | Last complete month (P1–P5); current and previous week (P6) |
| Organization | `dim_hierarchy_master[L1] > [L2] > [L3]` (through the TREATAS in the measures) | All |
| Employee country | `fact_profitability_metrics[employee_country]` | All |
| Customer | `dim_project[project_customer]` | All |
| Project | `dim_project[project_key]` (shown as `project_name`) | All (P6: the PM's projects) |

- **Weeks** run **Sunday to Saturday** (Auxis weeks; Ion, 2026-11-04), as `dim_calendar[start_of_week_sun]` / `[end_of_week_sat]`. `dim_calendar[year_week]` is Monday-based ISO and is not used (open item #22). The app works out "this week", "last week" and the Monday review window from the viewer's local date and sends them as `dim_calendar[date]` ranges. No `TODAY()` in DAX.
- **Month-over-month:** use the numeric `… MoM %_app` measures, or query the previous period.

## 3. Pages

### P1 · Effort Distribution (`/effort`)
**Purpose:** where the hours go.
- **Organization view** (whole page, Ion 2026-11-04): Project org (where the work is billed, default) or Employee org (where the people sit); every visual uses the `(Project Org)` or `(Employee Org)` `_app` measures.
- **KPI cards:** `[Synerion Hours (… Org)_app]` with `[Synerion Hours (… Org) MoM %_app]`; `[Productive Share (… Org)_app]` (subtask Regular Time, Activity 01/02 or Productive Time, excluding Holiday and Time Off pay, ÷ all hours; Ion 2026-11-04, #25); overtime hours (`pay_category_description` = Overtime); time off + holiday.
- **Hours by organization:** master hierarchy L1 > L2 > L3 in the selected org view, with share.
- **Hours by customer and project:** top 15 customers with share; drill to project and task (`task_name`).
- **Weekly trend:** last 13 Sunday–Saturday weeks (about 3 months, Ion 2026-11-04) ending with the period, stacked by `pay_category_description`.
- **Shrinkage:** hours by `subtask_category` (productive vs internal codes).

### P2 · Headcount Overview (`/headcount`)
**Purpose:** how many people over time.
- **KPI cards:** `[Headcount (Last Week)_app]` (Sunday–Saturday week that holds the period's last day with hours) with `[Headcount (Last Week) MoM %_app]`; `[People With Hours (Employee Org)_app]` in the period; contractors share (Contractor + GT Contractor; Ion 2026-11-04).
- **Monthly trend:** last 12 months ending with the period (Ion 2026-11-04), `[Headcount (Last Week)_app]` by `dim_calendar[year_month]` (each month shows its last week with data), stacked by `employee_reporting_category`.
- **By country** (`employee_country`) and **by organization** (`employee_L1-L3` through the master hierarchy).
- *Pending decision:* headcount = people who logged time (current measures) or active employees in UKG (needs a new measure on `dim_employee` hire/termination dates).

### P3 · FTE Overview (`/fte`)
**Purpose:** how the people are allocated.
- **FTE = allocation FTE** (Ion with Adan, 2026-11-04, #6): each person counts 1, split across projects by their share of the week's hours, in the last Sunday–Saturday week with hours. Not hours ÷ 40: people work night and special shifts.
- **KPI cards:** `[Allocated FTE (Last Week)_app]` with `[Allocated FTE MoM %_app]`, next to `[Headcount (Last Week)_app]`.
- **Allocated FTE by customer / project:** top 15 customers by FTE, with people for contrast. One person split between two projects counts 0.5 in each.
- **Matrix:** project L1 > L2 > L3 (rows) × last 12 months (columns) of `[Allocated FTE (Last Week)_app]`.
- **People detail:** with a customer or project selected (Ion, 2026-11-04), each person's hours, `[Time Allocation %_app]` and last-week FTE.

### P4 · Intercompany & Cross-Charge (`/flows`)
**Purpose:** hours that cross countries or areas. Replaces the "Analysis Type" field parameter.
- **Toggle:** Intercompany (`intercompany_flow`: CR Local, COL → USA, CR → USA …) or Cross Charge (`cross_charge_flow`: BPO Direct, ITO → DTF …). Hours use the employee org (Ion, 2026-11-04).
- **Matrix:** flow (rows) × the period's months (columns) of `[Synerion Hours (Employee Org)_app]`, with the model's total column. Rows expand to customer → project, and to employee (name) when a customer or project is selected (Ion, 2026-11-04; the full tree is ~27k rows a year).
- **KPI cards:** share of hours that are intercompany; share that are cross-charge; with an L1 area selected, `[Cross-Charge Hours Received_app]`, `[Cross-Charge Hours Lent_app]` and `[Net Cross-Charge Hours_app]` (L1 only: with L2/L3 selected they show its L1, labelled).
- **Flow breakdown** (instead of a Sankey, which Vega-Lite can't draw; Ion 2026-11-04): a decomposition tree, origin → destination (employee/project country, or employee/project L1) → customer → project; pick an item to open the next column.
- Check: February 2026 must total 223,641 h in both views, as in the current report.

### P5 · Revenue & Capacity Yield (`/yield`)
**Purpose:** revenue produced per unit of capacity.
- **Definitions** (Ion with Adan, 2026-11-05, #8): FTE = last-week allocation FTE (`Operational FTE (Last Week)` logic, Sunday–Saturday week); revenue per FTE = Adan's `Revenue per FTE`; annualized = Adan's `Annualized Revenue per FTE` (× 12), the key KPI for Adan. With an org filter, revenue follows the project's financial org and FTE the project org (same projects).
- **KPI cards:**
  - `[Actual Revenue_app]` with `[Actual Revenue MoM %_app]`.
  - `[Allocated FTE (Last Week, Project Org)_app]`.
  - `[Revenue per FTE_app]` with `[Revenue per FTE MoM %_app]`.
  - `[Annualized Revenue per FTE_app]`.
  - Shown for a **single month** (the measures are monthly by design). The period filter is forced to one month on this page.
- **Monthly trend:** revenue (bars) and revenue per FTE (line), last 12 months.
- **By organization (master hierarchy L1 > L2 > L3):** revenue, FTE, revenue per FTE, annualized, MoM.
- **Customers that grew / dropped most:** `[Actual Revenue MoM $_app]`, top 10 each, ranked in the query (TOPN) until `[Customer Rank by Revenue Growth_app]` / `[… Decline_app]` exist (#1).

### P6 · Project Progress, for PMs (`/projects`)

**Own app** (Ion, 2026-11-16): P6 moves to a PM-only Fabric App, `pm-app/` in this repo (its own Rayfin project, item `pm-project-progress`, same workspace and semantic model). Project Progress is its only page and home page; the header has no page tabs. The executive app keeps its Projects tab until the PM app is validated, then hides it. PM by project (#4) and per-person security (PM, their managers, directors, executives) follow, on the semantic model (see `04` and `06` Phase 6).

**Purpose:** day-by-day progress of my projects, and the Monday timesheet review.

**Look** (Ion, 2026-11-07): liquid glass on the whole page (filter row, banner, cards, tables), an exception to the Auxis "cards = surface" rule documented in `design-system/README.md`. Other pages keep the solid Auxis cards.

**Layout: a story in four acts** (Ion, 2026-11-16; replaces the 2026-11-13 rows). Each act has a small numbered heading with its question. (1) **Today**: half the width each, the Project budget card (SOW, Actual, Variance, % Actual, % Variance in one column, plan end date with days left at its foot; Variance, % Actual and % Variance as pills, red when the SOW is exceeded and green when there is SOW left, Ion 2026-11-21) and "Last week and this week vs plan". (2) **How we got here**: the weekly hours vs budget chart (the shape of the last 12 weeks), then "Hours vs budget by person" (people × week), which explains it. (3) **In money** (Ion, 2026-11-17): "Revenue by month vs Backlog" (∆ Rev and % Execution as the matrix's red/green pills, everything centred, Ion 2026-11-17) and **Revenue by person** side by side ("Hours vs budget by month" moved to the end of act 2). Revenue by person: treemap of revenue billed per person (Auxis ID), coloured by the person's share of billed (five tiers, official palette, tiles fade from the top-left; Ion 2026-11-17), the matrix's pill with their % Execution, "To date" / "Whole project" toggle, chips for plan not billed yet; one project only; Fixed Fee projects get a note (`08` § 23). (4) **What comes next** (revenue first, then hours; Ion, 2026-11-17; question "Where does the revenue land, and does the hours budget last at this pace?"): "Revenue to plan end" (below), then "Pace to plan end": hours budget left, weeks to plan end, pace needed and current pace (last 4 complete weeks), a burn-up (hours to date, budget, the current pace and the pace needed to the plan end, runout date), one sentence with the answer, and a "?" button that explains how it works (`08` § 19). No projection for Fixed Fee projects (#26, #27). **Revenue to plan end** (Guille, 2026-11-17; first card of act 4; `08` § 22): T&M revenue billed in Project Ops through the integration cutoff, then the Backlog of each week ahead, against the SOW. Tiles (SOW, billed to date, Backlog ahead, projected at end, vs SOW: red over, amber short), a cumulative chart (billed solid blue, projection dashed, plan dotted, SOW ink line, "Billed through" and "Projected" markers, hover per week), one sentence and a "?" button. Fixed Fee projects get a note instead (#17, #26); with several projects it sums the T&M ones and says what share of the SOW in scope they are. Stacked in one column on narrow screens. **One card with a toggle** (Ion, 2026-12-08, 6.21): act 4 shows one card at a time, Revenue to plan end or Pace to plan end (Projects by pace with several projects), picked with a **Revenue | Hours** toggle in the card head, revenue first. Each button carries its view's answer (dot and words, read from the stories the cards already tell): Revenue "−1% vs SOW" (amber short, red over, green on the SOW); Hours "run out 15 wks early" / "last to plan end" / "over budget" for one project, "2 of 3 won't last" for several (projects Projects by pace marks Runs out early or Over budget, out of those with an hours budget still running). Nothing on a button for Fixed Fee. Both queries run on load so the hidden view still raises its flag. On a phone the toggle goes under the title, full width, the answer under each label.

**Filters and aggregated view** (Ion, 2026-11-16). L1, L2, L3, Customer, Project manager and Project ("All projects (N)"), in cascade; no Week filter. Each list only shows what the viewer may see (row-level security). L1, L2 and L3 list only the orgs of the viewer's projects, by project org (hours fact `project_L1..L3`; Ion, 2026-11-17): a project billed under another org doesn't add that org to the list. The org, customer and PM choose the projects; every visual is then filtered by those project keys. With one project the page reads as above. With several: act 1 sums them ("Budget of N projects", latest plan end) and adds **Budget by project** under the two cards (PM feedback, 2026-11-20; PM app): counts by status (Over SOW, Near the limit = 90% of the SOW or more, On track, No SOW) that filter the list, and one row per project (customer, status, billed vs SOW bar with the 100% mark, % Actual, SOW, Actual, Variance, Hours vs plan last week), most billed against the SOW first, showing the ones over or near by default; a project's name opens it (threshold: open item #41); act 2 shows "Hours vs budget by project" (project × week, last 52 weeks, 25 rows then "Show all"; a project's name opens it); act 3 sums; act 4 shows "Projects by pace" (one row per project: PM, status, budget left, current vs needed pace, runout date, weeks before plan end; earliest runout first; a project's name opens it). Matrices scroll sideways from the first week (one project: its first week; several: 52 weeks) to this week, open at this week, with the name column and Total / Var. pinned. Active vs finished projects: open item #31.

**Matrix hours** (Ion, 2026-11-16): weeks already integrated into Project Operations show the hours in Project Ops (`Matrix Hours_app`, `08` § 20: every Actual revenue type since 2026-12-08, month-end adjustments included, so it reconciles with `fact_financials_unified`); later weeks, the current one always, show Synerion, marked "Synerion" in the header. Fixed Fee projects always show Synerion. The tooltip of an integrated week shows the billed hours, the Synerion hours and the adjustment, then the Synerion detail. The pay category list shows only the categories with hours, and on a week of the budget matrix the tooltip ends with **By day · vs Backlog** (Ion, 2026-12-08): Hours, Backlog and Diff per day, rows named on the left and a shaded column per day, so a PM sees which days make the week's difference. Same measures as the cell at day grain (`Matrix Hours_app`, `Planned Hours by Person_app`, `Matrix Hours vs Plan by Person_app`, query `projects-people-day-budget.dax`, run on hover), so the days add up to the week. The reconciliation matrix and the Total column keep the plain day strip (no plan per day there).

**Role rows** (Ion, 2026-11-17): plan that Project Operations assigns to a role instead of a person ("IT Manager · role, unassigned") reads like a person with no hours, as in the executives' Backlog vs Actuals report from `fact_financials_unified`: "0 of 21", a −21 pill and −100% (`projects-role-weeks.dax`: Diff = minus `Planned Hours Unassigned_app`, Variance = −100%). A role week whose plan nets to 0 reads "—". Catalog services keep "plan N" (#27).

**Project Ops vs Synerion matrix** (Ion, 2026-11-16, 6.10; one card with the budget matrix since 2026-12-08, 6.21): in act 2, the budget matrix's card has a toggle, **vs Backlog** (default) | **vs Synerion**, instead of a second card with the same layout. The title, subtitle, legend, KPIs and caption follow the toggle; the Synerion queries run only once it is picked. The "Go to last week's hours" link in the Monday banner switches back to vs Backlog. The vs Synerion view is the same layout comparing the Actual hours in Project Ops (every revenue type since 2026-12-08) with Synerion hours in integrated weeks (`08` § 21). Amber pill = a difference to check, neutral = match; weeks not integrated read "Not in Project Ops"; Fixed Fee projects are left out.

**Monday review banner** (Mondays, and any day until the integration runs):
"Review last week's hours (Sun dd – Sat dd). Synerion approval closes **today at end of day**; the integration to Project Operations runs **Tuesday early morning**." It links to the week table below, filtered to last week.

**KPI cards (whole project life):**
- `[Total Planned Revenue_app]`, `[Revenue Billed to Date_app]`, `[Revenue Left to Bill_app]`.
- `[Billing Progress %_app]`.
- `[Plan End Date_app]` with days left: < 30 days red, < 90 amber.

**This week and last week vs plan.** Two columns (last week, this week to date) × rows:
- `[Synerion Hours_app]`, `[Planned Hours_app]`, `[Hours vs Plan_app]`, `[Hours vs Plan %_app]`.
- `[Planned Revenue_app]`.
- People who logged time.

**Weekly trend (last 12 weeks):** Synerion hours (bars) vs planned hours (Backlog, line) and T&M hours billed in Project Ops (second line, Ion 2026-11-16) per week, with the current week marked as partial. No cards under it: the KPIs sit in two groups on top of the matrices, Project Ops vs budget (Backlog) and Project Ops vs Synerion, each showing its matrix's total row (Ion, 2026-11-16).

**Redesign, option A (Ion, 2026-12-08; mockups approved the same day).** Like with like, flat and minimal:
- Per week, two bars side by side: **Synerion** (gold) and **Project Ops** T&M billed hours (blue). Flat colours, 3px rounded tops, no gradient, sheen or bar shadow.
- The Synerion bar is solid gold for T&M and other projects, with the hours of **Fixed Fee projects** on top in light gold (`Synerion Hours Fixed Fee_app`): they have no weekly hour budget.
- The budget line is the **T&M plan only** (`Planned Hours T&M_app`), dashed ink with a smooth (monotone) curve and a ringed point on each week, 8 px across (Ion, 2026-12-08); the legend key shows the same point. The Fixed Fee plan lands on the 1st of the month and is not Synerion hours (#26/#27); it made the line spike in aggregate views (ITO: ~600 h a week jumping to 7,600 h).
- A week Project Ops hasn't posted yet: a dashed blue outline as tall as the solid gold part (the hours it will bill).
- Selection with no T&M plan in the window (Fixed Fee only): no budget line, rather than a flat zero.
- Selection with no Project Ops bar in the window (Fixed Fee only, e.g. MOS-401-10): the Synerion bar stands alone, centred on its week and as wide as in a pair (Ion, 2026-12-08).
- The legend lists only the series the chart draws: Synerion always; Fixed Fee projects, Project Ops and Backlog (T&M) only when the result has them (Ion, 2026-12-08).
- **No variance panel** (the lollipops are gone): three series and one variance read ambiguous. The tooltip shows Synerion, of which Fixed Fee, Project Ops, Backlog (T&M) and **Project Ops vs Backlog** (posted weeks only; "not posted yet" / "no T&M budget" in words). The variances by person or project stay in the two matrices.

**Who logged time on this project (selected week):** person, `task_name`, `pay_category_description`, hours on the project, their total hours that week, `[Time Allocation %_app]`, and a flag column:
- **"No hours this week"**: logged on this project in the previous 4 weeks but nothing in the selected week. Needs a model measure; proposed: `Hours Previous 4 Weeks_app` + `Missing This Week_app`.
- **"Unmapped task"**: `task_name` = "Unmapped Task".
- **"Overtime"**: pay category Overtime.

The PM uses this table to ask people for fixes before Monday's approval.

**Revenue by month:** `[Actual Revenue_app]` vs `[Planned Revenue_app]` per month, and `[Revenue vs Plan %_app]`.

**Hours not yet in Project Ops:** `[Hours Not Yet Billed_app]` for the period (logged in Synerion, not yet integrated).

### Project History, closed projects (PM app `/history`, build plan 6.19)

Ion, 2026-12-02 (open item #31, option C; mockup approved the same day). The PMs close their projects in Project Operations (Carolina, Accounting), and the app takes the status only from there: `dim_project[project_status]` (Active / Closed; Closed = `statecode` 1, whether the PM closed it, `statuscode` 192350000, or it was made inactive, `statuscode` 2; internal projects outside Project Ops are Active).

- **Tabs:** Project Health shows only active projects, Project History only closed ones (second tab). Each tab's project and PM lists, the "All projects (N)" count and the project in the URL follow its status; with nothing picked, the tab sends its whole project list to every query, so the other status never reaches it.
- **Several projects:** totals from `projects-kpis.dax` (closed projects in the selection, SOW, Billed, Final % of SOW) and the **Closed projects** table from `projects-history.dax`: project and customer, PM, status (Closed by PM / Inactive), last day with hours, last day billed, SOW, Billed, % of SOW. Most recent activity first; 25 rows, then "Show all". A project's name opens it.
- **One project:** Project Progress as its final result. Banner "Closed in Project Operations · last hours · last billed · planned finish" with a link back to the list; act 1 "How it ended": the project budget card (no days left) and **Whole project** (status, hours logged, last day with hours, last day billed, planned finish, PM) instead of last week / this week; acts 2 and 3 unchanged, with their windows ending at the project's last activity (last day with hours, else last day billed, never after today) instead of today; no Monday banner, no act 4.
- **No closing date:** Project Operations keeps none (`msdyn_actualend` and `msdyn_statusupdatedon` are empty), so the history reads the last activity.
- **No SOW left:** some closed projects have no Backlog left in the model (6 of 27 on 2026-12-02), so SOW, Variance and the shares show "—" (the model's % would read 0% and the variance would read as over the SOW); the budget card in Project Health does the same.
- **Measures and columns (`08` § 25, proposed):** `Project Last Hours Date_app`, `Project Last Billed Date_app`; `dim_project[project_status]`, `[project_status_reason]`, `[project_finish_date]` from gold.

## 4. Dependencies before P6 is useful

Numbers are open items in `04_decisions_and_open_items.md`.

1. **#1** `dim_project` duplicate key fixed: today every project-filtered query fails.
2. **#2** Synerion hours loaded daily, including unapproved time. Without it, P6 shows the last loaded week, which today is 2+ weeks old.
3. **#3** Confirmation that Backlog = full plan (`03_measure_review.md` § 2).
4. **#4** Project manager on `dim_project`, to default the selector to "my projects".

## 5. Out of scope for now

Cost, margin and profitability by cost (cost is in local currency; Project Ops standard cost and roles are outdated). The page structure leaves room for a "Margin" page once cost is fixed.
