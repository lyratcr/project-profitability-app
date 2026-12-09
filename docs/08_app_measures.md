# App Measures (`_app`)

> Project knowledge file. Created 2026-11-04 (build plan 1.1). **Status: CREATED 2026-11-04** in the published Dev model after Ion's approval (33 measures, all `State = Ready`). The two customer rank measures are still pending (§ 1). Source: `03_measure_review.md` § 3, with the changes in § 1.

All measures go in table `_Measures`, display folder `_app\<topic>`, description `ADDED 2026-11-04 (Fabric app): <text>`. Originals are not touched.

## 1. Changes vs `03_measure_review.md` § 3

| Measure | Change | Why |
|---|---|---|
| `Plan End Date_app` | `CALCULATE ( [Project End Date], REMOVEFILTERS ( 'dim_calendar' ) )` instead of `= [Project End Date]` | The original follows the date filter: in September 2026 it returns 2026-09-30 instead of the plan end (2029-12-01). P6 shows it as a whole-life KPI. |
| `Last Revenue Date_app` | T&M rows only | Actual has 164 rows dated after 2026-11-04 (Fixed Fee After Month $1.83 M dated 10–28 Nov; Manual Adjustment up to 2027-03-02), so the plain max returns 2027-03-02. T&M follows the hours integration (max 2026-10-30). |
| `Customer Rank by Revenue Growth_app`, `… Decline_app` | **Deferred** | The originals rank over `dim_project[project_customer]`, so they fail until open item #1 (duplicate `PROMETHEUS` key) is fixed. Create them after that. |
| All | Format strings set | The app reads them for display; several originals have none. |

## 2. Measures and validated values

Validated as query-scoped measures (`DEFINE MEASURE`) on 2026-11-04 against the published Dev model (refresh 11/04/2026 09:14 EST). Month = September 2026; week = Mon 2026-10-05 – Sun 2026-10-11.

| Folder | Measure | Format | Sep 2026 | Week of 10-05 |
|---|---|---|---|---|
| `_app\Hours` | **Synerion Hours_app** | `#,0` | 267,322 | 60,719 |
| `_app\Hours` | **Synerion Hours MoM %_app** | `0.0%` | 4.4% | 0.9% |
| `_app\Hours` | **Cross-Charge Hours Received_app** | `#,0` | 1,052 | 287 |
| `_app\Hours` | **Cross-Charge Hours Lent_app** | `#,0` | 1,359 | 353 |
| `_app\Hours` | **Net Cross-Charge Hours_app** | `#,0;-#,0;0` | -307 | -66 |
| `_app\People` | **People With Hours_app** | `#,0` | 1,605 | 1,538 |
| `_app\People` | **Headcount (Last Week)_app** | `#,0` | 1,544 | 1,538 |
| `_app\People` | **Allocated FTE (Last Week)_app** | `#,0.0` | 1,541.0 | 1,538.0 |
| `_app\People` | **Allocated FTE MoM %_app** | `0.0%` | 2.2% | 1.2% |
| `_app\People` | **Time Allocation %_app** | `0.0%` | 100.0% | 100.0% |
| `_app\Revenue` | **Actual Revenue_app** | `\$#,0;(\$#,0);\$#,0` | $6,033,393 | $2,845,079 |
| `_app\Revenue` | **Actual Revenue Last Month_app** | `\$#,0;(\$#,0);\$#,0` | $5,812,600 | $2,922,956 |
| `_app\Revenue` | **Actual Revenue MoM $_app** | `\$#,0;(\$#,0);\$#,0` | $220,794 | -$77,877 |
| `_app\Revenue` | **Actual Revenue MoM %_app** | `0.0%` | 3.8% | -2.7% |
| `_app\Yield` | **Revenue per FTE_app** | `\$#,0;(\$#,0);\$#,0` | $3,915 | $1,850 |
| `_app\Yield` | **Annualized Revenue per FTE_app** | `\$#,0;(\$#,0);\$#,0` | $46,983 | $22,198 |
| `_app\Yield` | **Revenue per Head_app** | `\$#,0;(\$#,0);\$#,0` | $3,908 | $1,850 |
| `_app\Yield` | **Revenue per FTE MoM %_app** | `0.0%` | 1.6% | -3.8% |
| `_app\Projects` | **Revenue Billed to Date_app** | `\$#,0;(\$#,0);\$#,0` | $121,380,542 | $121,380,542 |
| `_app\Projects` | **Total Planned Revenue_app** | `\$#,0;(\$#,0);\$#,0` | $228,031,572 | $228,031,572 |
| `_app\Projects` | **Revenue Left to Bill_app** | `\$#,0;(\$#,0);\$#,0` | $106,651,030 | $106,651,030 |
| `_app\Projects` | **Billing Progress %_app** | `0.0%` | 53.2% | 53.2% |
| `_app\Projects` | **Plan End Date_app** | `yyyy-mm-dd` | 2029-12-01 | 2029-12-01 |
| `_app\Projects` | **Planned Revenue_app** | `\$#,0;(\$#,0);\$#,0` | $6,103,163 | $297,888 |
| `_app\Projects` | **Planned Hours_app** | `#,0` | 30,891 | 5,284 |
| `_app\Projects` | **Billed Hours_app** | `#,0` | 30,864 | 9,854 |
| `_app\Projects` | **Revenue vs Plan_app** | `\$#,0;(\$#,0);\$#,0` | -$69,770 | $2,547,191 |
| `_app\Projects` | **Revenue vs Plan %_app** (FIXED 2026-11-17, % Execution) | `0%` | 98.9% | 955.1% |
| `_app\Projects` | **Hours vs Plan_app** | `#,0;-#,0;0` | 236,431 | 55,435 |
| `_app\Projects` | **Hours vs Plan %_app** | `0.0%` | 865.4% | 1149.1% |
| `_app\Projects` | **Hours Not Yet Billed_app** | `#,0;-#,0;0` | 236,458 | 50,865 |
| `_app\Data health` | **Last Synerion Date_app** | `yyyy-mm-dd` | 2026-11-03 | 2026-11-03 |
| `_app\Data health` | **Last Revenue Date_app** | `yyyy-mm-dd` | 2026-10-30 | 2026-10-30 |

Re-run after creation against the model measures (no `DEFINE`): all 37 columns identical in both windows.

Independent checks (plain `SUM` / `DISTINCTCOUNT` in the same query) agree exactly: hours 267,322 / 60,719; actual revenue $6,033,393 / $2,845,079; plan revenue $6,103,163 / $297,888; people 1,605 / 1,538.

## 3. DAX and descriptions

### Synerion Hours_app

Folder `_app\Hours` · format `#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Hours logged in Synerion (all pay categories).`

```dax
[Total Worked Hours]
```

### Synerion Hours MoM %_app

Folder `_app\Hours` · format `0.0%`  
Description: `ADDED 2026-11-04 (Fabric app): Change in Synerion hours vs the same period one month earlier (numeric).`

```dax
VAR _lm = CALCULATE ( [Synerion Hours_app], DATEADD ( dim_calendar[date], -1, MONTH ) )
RETURN DIVIDE ( [Synerion Hours_app] - _lm, _lm )
```

### Cross-Charge Hours Received_app

Folder `_app\Hours` · format `#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Hours other areas' people logged on this area's projects.`

```dax
[Cross-Charge Hours In]
```

### Cross-Charge Hours Lent_app

Folder `_app\Hours` · format `#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Hours this area's people logged on other areas' projects.`

```dax
[Cross-Charge Hours Out]
```

### Net Cross-Charge Hours_app

Folder `_app\Hours` · format `#,0;-#,0;0`  
Description: `ADDED 2026-11-04 (Fabric app): Received minus lent cross-charge hours.`

```dax
[Net Cross-Charge Hours]
```

### People With Hours_app

Folder `_app\People` · format `#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Distinct people who logged time in the period.`

```dax
[Active Headcount]
```

### Headcount (Last Week)_app

Folder `_app\People` · format `#,0`  
Description: `ADDED 2026-11-04 (Fabric app): People who logged time in the last week with data inside the period.`

```dax
[Operational Headcount (Last Week)]
```

### Allocated FTE (Last Week)_app

Folder `_app\People` · format `#,0.0`  
Description: `ADDED 2026-11-04 (Fabric app): Allocation FTE in the last week with data: each person's time split across projects (a person totals 1).`

```dax
[Operational FTE (Last Week)]
```

### Allocated FTE MoM %_app

Folder `_app\People` · format `0.0%`  
Description: `ADDED 2026-11-04 (Fabric app): Change in allocated FTE vs one month earlier (numeric).`

```dax
VAR _lm = CALCULATE ( [Allocated FTE (Last Week)_app], DATEADD ( dim_calendar[date], -1, MONTH ) )
RETURN DIVIDE ( [Allocated FTE (Last Week)_app] - _lm, _lm )
```

### Time Allocation %_app

Folder `_app\People` · format `0.0%`  
Description: `ADDED 2026-11-04 (Fabric app): Share of a person's hours on the row's project.`

```dax
[FTE Time Allocation %]
```

### Actual Revenue_app

Folder `_app\Revenue` · format `\$#,0;(\$#,0);\$#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Actual-scenario revenue (USD); follows the master hierarchy when it is filtered.`

```dax
[Total Revenue (Master Hierarchy)]
```

### Actual Revenue Last Month_app

Folder `_app\Revenue` · format `\$#,0;(\$#,0);\$#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Actual revenue one month earlier.`

```dax
[Last Month Revenue (Master Hierarchy)]
```

### Actual Revenue MoM $_app

Folder `_app\Revenue` · format `\$#,0;(\$#,0);\$#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Actual revenue change vs one month earlier (USD).`

```dax
[Revenue MoM $ (Master Hierarchy)]
```

### Actual Revenue MoM %_app

Folder `_app\Revenue` · format `0.0%`  
Description: `ADDED 2026-11-04 (Fabric app): Actual revenue change vs one month earlier (numeric).`

```dax
VAR _lm = [Actual Revenue Last Month_app]
RETURN DIVIDE ( [Actual Revenue_app] - _lm, _lm )
```

### Revenue per FTE_app

Folder `_app\Yield` · format `\$#,0;(\$#,0);\$#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Actual revenue / allocated FTE (last week). Monthly context only.`

```dax
[Revenue per FTE]
```

### Annualized Revenue per FTE_app

Folder `_app\Yield` · format `\$#,0;(\$#,0);\$#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Revenue per FTE x 12. Valid for a single month only.`

```dax
[Annualized Revenue per FTE]
```

### Revenue per Head_app

Folder `_app\Yield` · format `\$#,0;(\$#,0);\$#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Actual revenue / headcount (last week). Monthly context only.`

```dax
[Revenue per Headcount]
```

### Revenue per FTE MoM %_app

Folder `_app\Yield` · format `0.0%`  
Description: `ADDED 2026-11-04 (Fabric app): Change in revenue per FTE vs one month earlier (numeric).`

```dax
VAR _lm = CALCULATE ( [Revenue per FTE_app], DATEADD ( dim_calendar[date], -1, MONTH ) )
RETURN DIVIDE ( [Revenue per FTE_app] - _lm, _lm )
```

### Revenue Billed to Date_app

Folder `_app\Projects` · format `\$#,0;(\$#,0);\$#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Actual revenue over the project's life (ignores the date filter).`

```dax
[LTD Actual Revenue]
```

### Total Planned Revenue_app

Folder `_app\Projects` · format `\$#,0;(\$#,0);\$#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Whole plan (Backlog scenario, all dates).`

```dax
[LTD Backlog]
```

### Revenue Left to Bill_app

Folder `_app\Projects` · format `\$#,0;(\$#,0);\$#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Plan minus billed to date.`

```dax
[Remaining Backlog]
```

### Billing Progress %_app

Folder `_app\Projects` · format `0.0%`  
Description: `ADDED 2026-11-04 (Fabric app): Billed to date / total plan.`

```dax
[Project Progress %]
```

### Plan End Date_app

Folder `_app\Projects` · format `yyyy-mm-dd`  
Description: `ADDED 2026-11-04 (Fabric app): Last date in the plan (Backlog), whole project life. Unlike the original, it ignores the date filter.`

```dax
CALCULATE ( [Project End Date], REMOVEFILTERS ( 'dim_calendar' ) )
```

### Planned Revenue_app

Folder `_app\Projects` · format `\$#,0;(\$#,0);\$#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Plan (Backlog) revenue in the selected period.`

```dax
CALCULATE ( SUM ( fact_revenue_metrics[actual_revenue_usd] ), fact_revenue_metrics[scenario] = "Backlog" )
```

### Planned Hours_app

Folder `_app\Projects` · format `#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Plan (Backlog) hours in the selected period.`

```dax
CALCULATE ( SUM ( fact_revenue_metrics[hours_quantity] ), fact_revenue_metrics[scenario] = "Backlog" )
```

### Billed Hours_app

Folder `_app\Projects` · format `#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Hours integrated into Project Operations (Actual) in the period.`

```dax
CALCULATE ( SUM ( fact_revenue_metrics[hours_quantity] ), fact_revenue_metrics[scenario] = "Actual" )
```

### Revenue vs Plan_app

Folder `_app\Projects` · format `\$#,0;(\$#,0);\$#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Actual minus planned revenue. Monthly or longer periods only.`

```dax
[Actual Revenue_app] - [Planned Revenue_app]
```

### Revenue vs Plan %_app

Folder `_app\Projects` · format `0%` (was `0.0%`)  
Description: `ADDED 2026-11-04 (Fabric app): Actual / planned revenue. Monthly or longer periods only. FIXED 2026-11-17 (Fabric app): % Execution as in the executives' dashboard (Actuals vs Backlog): ...`

FIXED 2026-11-17 (Ion: "Sí, corrígela"): same logic as the executives' dashboard measure `% Execution Actuals vs Backlog`, so both apps read like it. Was `DIVIDE ( [Actual Revenue_app], [Planned Revenue_app] )`.

```dax
VAR _Actuals = COALESCE ( [Actual Revenue_app], 0 )
VAR _Backlog = [Planned Revenue_app]
RETURN
    SWITCH (
        TRUE (),
        _Actuals = 0 && _Backlog = 0, BLANK (),        -- 1: no activity
        _Actuals < 0 && _Backlog = 0, 0,               -- 2: credit note, no Backlog
        _Actuals > 0 && _Backlog = 0, 1,               -- 3: unbudgeted revenue (upside)
        DIVIDE ( _Actuals, _Backlog )                  -- 4: standard (a negative Actual gives a negative %)
    )
```

Validated on the published model (2026, project × month, 1,711 rows): 60 upside months now 100% (e.g. SIM-101-02 Jan 2026, $22,382 with no Backlog), 24 credit-note months 0% (MOS-401-04 Jan 2026, −$27,380), 174 months with Backlog and nothing billed 0% (all three were blank before); where both Actual and Backlog exist the value equals the plain DIVIDE (0 differences). Valid in `INFO.MEASURES()`.

### Hours vs Plan_app

Folder `_app\Projects` · format `#,0;-#,0;0`  
Description: `ADDED 2026-11-04 (Fabric app): Synerion minus planned hours. Project level only.`

```dax
[Synerion Hours_app] - [Planned Hours_app]
```

### Hours vs Plan %_app

Folder `_app\Projects` · format `0.0%`  
Description: `ADDED 2026-11-04 (Fabric app): Synerion / planned hours. Project level only; blank without plan hours.`

```dax
DIVIDE ( [Synerion Hours_app], [Planned Hours_app] )
```

### Hours Not Yet Billed_app

Folder `_app\Projects` · format `#,0;-#,0;0`  
Description: `ADDED 2026-11-04 (Fabric app): Hours in Synerion not yet integrated into Project Operations.`

```dax
[Synerion Hours_app] - [Billed Hours_app]
```

### Last Synerion Date_app

Folder `_app\Data health` · format `yyyy-mm-dd`  
Description: `ADDED 2026-11-04 (Fabric app): Last day with Synerion hours loaded.`

```dax
CALCULATE ( MAX ( fact_profitability_metrics[transaction_date] ), REMOVEFILTERS () )
```

### Last Revenue Date_app

Folder `_app\Data health` · format `yyyy-mm-dd`  
Description: `ADDED 2026-11-04 (Fabric app): Last day with T&M actuals (follows the hours integration); other revenue types are posted with future dates.`

```dax
CALCULATE (
    MAX ( fact_revenue_metrics[transaction_date] ),
    fact_revenue_metrics[scenario] = "Actual",
    fact_revenue_metrics[revenue_type] = "T&M",
    REMOVEFILTERS ()
)
```

## 4. Notes for the pages

- **Revenue vs plan is monthly.** In the week of 10-05, actual revenue is $2.85 M against a $0.30 M plan (955%): actuals are posted in lumps (fixed fee, adjustments), not daily. P6's weekly table should show hours vs plan only; revenue vs plan goes in the monthly view.
- **`Actual Revenue Last Month_app` in a weekly context** is the same week shifted one month back; it is only meaningful for a whole month.
- **Hours vs plan only per project:** company-wide, Synerion hours include internal and non-billable time (Sep 2026: 865%).
- **`Time Allocation %_app`** is 100% at total level by design; it is meaningful per person and project.

## 5. P6 "No hours this week" flag (build plan 1.2): CREATED 2026-11-04

Created in the Dev model after Ion's approval (`State = Ready`); re-validated against the model measures with identical results. For the P6 "Who logged time" table: a person who logged time on the project in the 4 weeks before the selected week, but nothing in it. The app sends the week as a `dim_calendar[date]` range (Monday–Sunday); the measures take its first day, so no `TODAY()` is involved.

### Hours Previous 4 Weeks_app

Folder `_app\Projects` · format `#,0`  
Description: `ADDED 2026-11-04 (Fabric app): Synerion hours in the 28 days before the first date of the selected period (the 4 weeks before the selected week).`

```dax
VAR _start = MIN ( dim_calendar[date] )
RETURN
    CALCULATE (
        [Synerion Hours_app],
        REMOVEFILTERS ( dim_calendar ),
        DATESBETWEEN ( dim_calendar[date], _start - 28, _start - 1 )
    )
```

### Missing This Week_app

Folder `_app\Projects` · format `0`  
Description: `ADDED 2026-11-04 (Fabric app): 1 when there are hours in the previous 4 weeks but none in the selected period; blank otherwise. Use per person and project.`

```dax
IF ( [Hours Previous 4 Weeks_app] > 0 && COALESCE ( [Synerion Hours_app], 0 ) = 0, 1 )
```

Because `Hours Previous 4 Weeks_app` is non-blank for them, `SUMMARIZECOLUMNS` keeps the people who logged nothing in the week; the table gets one row per person who logged in either window.

### Validation (query-scoped, 2026-11-04)

Grouped by `fact_profitability_metrics[ukg_employee_id]`, filtered on `fact_profitability_metrics[project_key]` (not `dim_project`, because of open item #1). Independent check: the same 4-week sum with fixed `transaction_date` bounds.

| Project | Week | Rows | With hours | Flagged | Independent flagged | Prev-4-weeks hours = check |
|---|---|---|---|---|---|---|
| PAR-401-01 | Sun 2026-10-25 – Sat 10-31 (last full week) | 109 | 104 | 5 | 5 | 18,931 = 18,931 |
| PAR-401-05 | Sun 2026-10-25 – Sat 10-31 | 363 | 350 | 13 | 13 | 53,630 = 53,630 |
| PAR-401-01 | Sun 2026-11-01 – Wed 11-04 (current week to date; hours through Tue 11-03) | 108 | 97 | 11 | 11 | 18,769 = 18,769 |

*Corrected 2026-11-04 (task 2.3):* the first version of this table used 2026-10-27 – 11-02 and 11-03 – 11-09, which are Tuesday–Monday ranges (2026-10-27 is a Tuesday). The measures were right (they use the first date the app sends); the table now uses real **Sunday–Saturday** weeks (Auxis weeks), built by `app/src/lib/weeks.ts`.

No row is flagged while having hours in the week.

**Note for P6:** on the current (partial) week the flag means "nothing logged *yet* this week" (11 people by Wednesday morning). The page should label it that way for the current week, and use the full last week for the Monday review.

## 6. Master-hierarchy-aware measures (open item #19): CREATED 2026-11-04

Created and updated in the Dev model after Ion's approval (all `State = Ready`, formats and folders as below). Re-run against the model measures: same values as the validation table (no org: hours 267,322, people 1,605, plan $6,103,163; L1 = BPO: employee-org hours 173,552, project-org hours 171,716, plan $3,426,309, planned hours 2,977, billed hours 3,378). `Planned Revenue_app`, `Planned Hours_app` and `Billed Hours_app` keep their ADDED text and gain a FIXED line.

`dim_hierarchy_master` has no relationships and serves both views (Ion, 2026-11-04). Each measure maps it with `TREATAS` to the org that fits it, like the existing headcount (employee org), cross-charge (project org) and revenue (financial org) measures. With no org selected, every measure returns its unfiltered value. Pages choose the employee-org or project-org version per visual (P1 "where the people sit" vs "where the work is billed").

`UPDATE` rows change `_app` measures created in § 2 (ours, not used by any page yet); `Revenue vs Plan_app` and `Hours Not Yet Billed_app` follow automatically.

| Measure | Action | Folder | Format |
|---|---|---|---|
| **Synerion Hours (Employee Org)_app** | NEW | `_app\Hours` | `#,0` |
| **Synerion Hours (Project Org)_app** | NEW | `_app\Hours` | `#,0` |
| **People With Hours (Employee Org)_app** | NEW | `_app\People` | `#,0` |
| **People With Hours (Project Org)_app** | NEW | `_app\People` | `#,0` |
| **Planned Revenue_app** | UPDATE | `_app\Projects` | `\$#,0;(\$#,0);\$#,0` |
| **Planned Hours_app** | UPDATE | `_app\Projects` | `#,0` |
| **Billed Hours_app** | UPDATE | `_app\Projects` | `#,0` |

### Validation (query-scoped, 2026-11-04)

September 2026, `dim_hierarchy_master[L1] = "BPO"`, against plain filters on the fact's own org column:

| Measure | Via master hierarchy | Direct fact filter | |
|---|---|---|---|
| Hours, employee org | 173,552 | 173,552 | exact |
| People, employee org | 1,045 | 1,045 | exact |
| Hours, project org | 171,716 | 173,612 | −1,896 h: project-org combos missing from the hierarchy (#21) |
| People, project org | 1,035 | 1,047 | same cause |
| Planned revenue, financial org | $3,426,309 | $3,426,309 | exact |
| Planned hours, financial org | 2,977 | 2,977 | exact |
| Billed hours, financial org | 3,378 | 3,378 | exact |

No org selected: every measure equals its unfiltered value (hours 267,322; people 1,605; plan $6,103,163). September 2025 shows small gaps (employee-org hours 163,276 vs 163,364) because the hierarchy only has 2026 combos (`01_model_overview.md` issue 7).

### DAX

#### Synerion Hours (Employee Org)_app (NEW)

Description: `ADDED 2026-11-04 (Fabric app): Synerion hours of the people who sit in the selected org (employee org).`

```dax
IF (
    ISFILTERED ( dim_hierarchy_master[L1] ) || ISFILTERED ( dim_hierarchy_master[L2] ) || ISFILTERED ( dim_hierarchy_master[L3] ),
    CALCULATE (
        [Total Worked Hours],
        TREATAS (
            SUMMARIZE ( dim_hierarchy_master, dim_hierarchy_master[L1], dim_hierarchy_master[L2], dim_hierarchy_master[L3] ),
            fact_profitability_metrics[employee_L1], fact_profitability_metrics[employee_L2], fact_profitability_metrics[employee_L3]
        )
    ),
    [Total Worked Hours]
)
```

#### Synerion Hours (Project Org)_app (NEW)

Description: `ADDED 2026-11-04 (Fabric app): Synerion hours logged on projects that belong to the selected org (project org).`

```dax
IF (
    ISFILTERED ( dim_hierarchy_master[L1] ) || ISFILTERED ( dim_hierarchy_master[L2] ) || ISFILTERED ( dim_hierarchy_master[L3] ),
    CALCULATE (
        [Total Worked Hours],
        TREATAS (
            SUMMARIZE ( dim_hierarchy_master, dim_hierarchy_master[L1], dim_hierarchy_master[L2], dim_hierarchy_master[L3] ),
            fact_profitability_metrics[project_L1], fact_profitability_metrics[project_L2], fact_profitability_metrics[project_L3]
        )
    ),
    [Total Worked Hours]
)
```

#### People With Hours (Employee Org)_app (NEW)

Description: `ADDED 2026-11-04 (Fabric app): People with hours who sit in the selected org.`

```dax
IF (
    ISFILTERED ( dim_hierarchy_master[L1] ) || ISFILTERED ( dim_hierarchy_master[L2] ) || ISFILTERED ( dim_hierarchy_master[L3] ),
    CALCULATE (
        [Active Headcount],
        TREATAS (
            SUMMARIZE ( dim_hierarchy_master, dim_hierarchy_master[L1], dim_hierarchy_master[L2], dim_hierarchy_master[L3] ),
            fact_profitability_metrics[employee_L1], fact_profitability_metrics[employee_L2], fact_profitability_metrics[employee_L3]
        )
    ),
    [Active Headcount]
)
```

#### People With Hours (Project Org)_app (NEW)

Description: `ADDED 2026-11-04 (Fabric app): People with hours on the selected org's projects.`

```dax
IF (
    ISFILTERED ( dim_hierarchy_master[L1] ) || ISFILTERED ( dim_hierarchy_master[L2] ) || ISFILTERED ( dim_hierarchy_master[L3] ),
    CALCULATE (
        [Active Headcount],
        TREATAS (
            SUMMARIZE ( dim_hierarchy_master, dim_hierarchy_master[L1], dim_hierarchy_master[L2], dim_hierarchy_master[L3] ),
            fact_profitability_metrics[project_L1], fact_profitability_metrics[project_L2], fact_profitability_metrics[project_L3]
        )
    ),
    [Active Headcount]
)
```

#### Planned Revenue_app (UPDATE)

Description: `FIXED 2026-11-04 (Fabric app): Plan (Backlog) revenue in the selected period; follows the master hierarchy through the financial org.`

```dax
IF (
    ISFILTERED ( dim_hierarchy_master[L1] ) || ISFILTERED ( dim_hierarchy_master[L2] ) || ISFILTERED ( dim_hierarchy_master[L3] ),
    CALCULATE (
        CALCULATE ( SUM ( fact_revenue_metrics[actual_revenue_usd] ), fact_revenue_metrics[scenario] = "Backlog" ),
        TREATAS (
            SUMMARIZE ( dim_hierarchy_master, dim_hierarchy_master[L1], dim_hierarchy_master[L2], dim_hierarchy_master[L3] ),
            fact_revenue_metrics[financial_L1], fact_revenue_metrics[financial_L2], fact_revenue_metrics[financial_L3]
        )
    ),
    CALCULATE ( SUM ( fact_revenue_metrics[actual_revenue_usd] ), fact_revenue_metrics[scenario] = "Backlog" )
)
```

#### Planned Hours_app (UPDATE)

Description: `FIXED 2026-11-04 (Fabric app): Plan (Backlog) hours in the selected period; follows the master hierarchy through the financial org.`

```dax
IF (
    ISFILTERED ( dim_hierarchy_master[L1] ) || ISFILTERED ( dim_hierarchy_master[L2] ) || ISFILTERED ( dim_hierarchy_master[L3] ),
    CALCULATE (
        CALCULATE ( SUM ( fact_revenue_metrics[hours_quantity] ), fact_revenue_metrics[scenario] = "Backlog" ),
        TREATAS (
            SUMMARIZE ( dim_hierarchy_master, dim_hierarchy_master[L1], dim_hierarchy_master[L2], dim_hierarchy_master[L3] ),
            fact_revenue_metrics[financial_L1], fact_revenue_metrics[financial_L2], fact_revenue_metrics[financial_L3]
        )
    ),
    CALCULATE ( SUM ( fact_revenue_metrics[hours_quantity] ), fact_revenue_metrics[scenario] = "Backlog" )
)
```

#### Billed Hours_app (UPDATE)

Description: `FIXED 2026-11-04 (Fabric app): Hours integrated into Project Operations (Actual); follows the master hierarchy through the financial org.`

```dax
IF (
    ISFILTERED ( dim_hierarchy_master[L1] ) || ISFILTERED ( dim_hierarchy_master[L2] ) || ISFILTERED ( dim_hierarchy_master[L3] ),
    CALCULATE (
        CALCULATE ( SUM ( fact_revenue_metrics[hours_quantity] ), fact_revenue_metrics[scenario] = "Actual" ),
        TREATAS (
            SUMMARIZE ( dim_hierarchy_master, dim_hierarchy_master[L1], dim_hierarchy_master[L2], dim_hierarchy_master[L3] ),
            fact_revenue_metrics[financial_L1], fact_revenue_metrics[financial_L2], fact_revenue_metrics[financial_L3]
        )
    ),
    CALCULATE ( SUM ( fact_revenue_metrics[hours_quantity] ), fact_revenue_metrics[scenario] = "Actual" )
)
```

## 7. Org-aware hours MoM (open item #24): CREATED 2026-11-04

`Synerion Hours MoM %_app` is built on `Synerion Hours_app`, which ignores `dim_hierarchy_master`. P1's hours KPI needs a MoM that follows the org filter in the same org view as the hours it sits next to. Created in the Dev model after Ion's approval (`State = Ready`); re-run against the model measures with identical values (October 2026: no org 1.4517% both; L1 = BPO −1.0153% / −1.0124%; week Oct 25–31, L1 = BPO, 27.99% / 28.17%).

| Measure | Action | Folder | Format |
|---|---|---|---|
| **Synerion Hours (Employee Org) MoM %_app** | NEW | `_app\Hours` | `0.0%` |
| **Synerion Hours (Project Org) MoM %_app** | NEW | `_app\Hours` | `0.0%` |

### Validation (query-scoped, 2026-11-04)

October 2026 vs September 2026:

| Context | Employee Org MoM | Project Org MoM | `Synerion Hours MoM %_app` | Independent check |
|---|---|---|---|---|
| No org | 1.45% | 1.45% | 1.45% | equal to the existing measure ✓ |
| Week Oct 25–31, L1 = BPO | 27.99% | 28.17% | — | (38,940 − 30,425) / 30,425 ✓ (plain SUM of `worked_hours`, `employee_L1`; one month back is Sep 25–30) |
| L1 = BPO | −1.02% | −1.01% | 1.45% (company-wide, wrong under the filter) | employee: (171,790 − 173,552) / 173,552 = −1.02% ✓ (fact `employee_L1`); project: (169,978 − 171,716) / 171,716 = −1.01% ✓ (same master-hierarchy measure; the fact's `project_L1` gives 171,788 / 173,612 because of #21) |

### DAX

#### Synerion Hours (Employee Org) MoM %_app (NEW)

Description: `ADDED 2026-11-04 (Fabric app): Change in employee-org Synerion hours vs the same period one month earlier (numeric); follows the master hierarchy.`

```dax
VAR _lm = CALCULATE ( [Synerion Hours (Employee Org)_app], DATEADD ( dim_calendar[date], -1, MONTH ) )
RETURN DIVIDE ( [Synerion Hours (Employee Org)_app] - _lm, _lm )
```

#### Synerion Hours (Project Org) MoM %_app (NEW)

Description: `ADDED 2026-11-04 (Fabric app): Change in project-org Synerion hours vs the same period one month earlier (numeric); follows the master hierarchy.`

```dax
VAR _lm = CALCULATE ( [Synerion Hours (Project Org)_app], DATEADD ( dim_calendar[date], -1, MONTH ) )
RETURN DIVIDE ( [Synerion Hours (Project Org)_app] - _lm, _lm )
```

## 8. Productive share (open item #25): CREATED 2026-11-04

`subtask_category` holds the Synerion auxiliar code: "Default" becomes "Regular Time", a null code "Productive Time" (none in 2026), and named codes keep their name. Ion (2026-11-04): **productive = subtask Regular Time, Activity 01, Activity 02 or Productive Time, excluding pay categories Holiday and Time Off**, over all Synerion hours. One measure per org view, like the hours measures (P1 has a page-level employee / project org toggle). Created in the Dev model after Ion's approval (`State = Ready`); re-run against the model measures with identical values (October 2026: no org 93.6261%; L1 = BPO 92.3229% / 92.4402%; week Oct 25–31, L1 = BPO, 92.9730% / 93.0772%).

| Measure | Action | Folder | Format |
|---|---|---|---|
| **Productive Share (Employee Org)_app** | NEW | `_app\Hours` | `0.0%` |
| **Productive Share (Project Org)_app** | NEW | `_app\Hours` | `0.0%` |

### Validation (query-scoped, 2026-11-04)

| Context | Employee org | Project org | Independent check (plain SUM of `worked_hours`, `employee_L1`) |
|---|---|---|---|
| October 2026, no org | 93.6% | 93.6% | 253,917 / 271,203 (from the subtask × pay category breakdown) ✓ |
| October 2026, L1 = BPO | 92.3% | 92.4% | 158,601 / 171,790 = 92.3% ✓ |
| Week Oct 25–31, no org | 94.3% | 94.3% | — |
| Week Oct 25–31, L1 = BPO | 93.0% | 93.1% | 36,204 / 38,940 = 93.0% ✓ |

### DAX

#### Productive Share (Employee Org)_app (NEW)

Description: `ADDED 2026-11-04 (Fabric app): Share of employee-org Synerion hours that are productive: subtask Regular Time, Activity 01/02 or Productive Time, excluding Holiday and Time Off pay.`

```dax
DIVIDE (
    CALCULATE (
        [Synerion Hours (Employee Org)_app],
        KEEPFILTERS ( fact_profitability_metrics[subtask_category] IN { "Regular Time", "Activity 01", "Activity 02", "Productive Time" } ),
        KEEPFILTERS ( NOT fact_profitability_metrics[pay_category_description] IN { "Holiday", "Time Off" } )
    ),
    [Synerion Hours (Employee Org)_app]
)
```

#### Productive Share (Project Org)_app (NEW)

Description: `ADDED 2026-11-04 (Fabric app): Share of project-org Synerion hours that are productive: subtask Regular Time, Activity 01/02 or Productive Time, excluding Holiday and Time Off pay.`

```dax
DIVIDE (
    CALCULATE (
        [Synerion Hours (Project Org)_app],
        KEEPFILTERS ( fact_profitability_metrics[subtask_category] IN { "Regular Time", "Activity 01", "Activity 02", "Productive Time" } ),
        KEEPFILTERS ( NOT fact_profitability_metrics[pay_category_description] IN { "Holiday", "Time Off" } )
    ),
    [Synerion Hours (Project Org)_app]
)
```

## 9. Headcount on Sunday–Saturday weeks (open item #22, P2): CREATED 2026-11-04

`Headcount (Last Week)_app` points to the original `[Operational Headcount (Last Week)]`, which finds "the last week" with `dim_calendar[year_week]`: Monday-based ISO weeks with broken year-end labels (#22). October 2026 counts Mon Oct 26 – Sun Nov 1 (1,562) and December 2025 jumps to 1,767. P2 needs it on Auxis weeks (Sunday–Saturday). Nothing else uses the `_app` measure (`Revenue per Head_app` uses the original). Updated / created in the Dev model after Ion's approval (`State = Ready`); re-run against the model measures with identical values (Dec 2025 1,326; Sep 2026 1,543; Oct 2026 1,561 / +1.1666%; Oct 2026 L1 = BPO 992 / −1.1952%). The original `Operational Headcount (Last Week)` is unchanged (the Power BI report uses it).

The week is the Sunday–Saturday week that holds **the last day with hours in the period** (option A). It can run past the period end, like the original: September 2026 = Sep 27 – Oct 3. The alternative, the last complete week ending inside the period (option B), was dropped: for a month in progress (November 2026, hours to Nov 3) it returns October's week, outside the period. The last day ignores every filter on the fact except the calendar (`ALLEXCEPT`), so stacked categories, countries and orgs share one week.

| Measure | Action | Folder | Format |
|---|---|---|---|
| **Headcount (Last Week)_app** | UPDATE | `_app\People` | `#,0` |
| **Headcount (Last Week) MoM %_app** | NEW | `_app\People` | `0.0%` |

### Validation (query-scoped, 2026-11-04)

| Month | Original (`year_week`) | Proposed | Week | Independent check (DISTINCTCOUNT of `ukg_employee_id` in the week) |
|---|---|---|---|---|
| Dec 2025 | 1,767 | 1,326 | Dec 28 – Jan 3 | 1,326 ✓ |
| Sep 2026 | 1,544 | 1,543 | Sep 27 – Oct 3 | 1,543 ✓ |
| Oct 2026 | 1,562 | 1,561 | Oct 25 – 31 | 1,561 ✓ |
| Oct 2026, L1 = BPO (employee org) | — | 992 | Oct 25 – 31 | 992 ✓ (fact `employee_L1`) |

MoM, October 2026: all orgs +1.17% = (1,561 − 1,543) / 1,543 ✓; L1 = BPO −1.20% = (992 − 1,004) / 1,004 ✓. Contractors (Contractor + GT Contractor, sliced in the query) 95 ✓.

### DAX

#### Headcount (Last Week)_app (UPDATE)

Description: `FIXED 2026-11-04 (Fabric app): People who logged time in the Sunday–Saturday week that holds the last day with hours in the period (may run past the period end); follows the master hierarchy through the employee org.`

```dax
VAR _last = CALCULATE ( MAX ( fact_profitability_metrics[transaction_date] ), ALLEXCEPT ( fact_profitability_metrics, dim_calendar ) )
VAR _start = _last - WEEKDAY ( _last, 1 ) + 1
RETURN
    IF (
        ISFILTERED ( dim_hierarchy_master[L1] ) || ISFILTERED ( dim_hierarchy_master[L2] ) || ISFILTERED ( dim_hierarchy_master[L3] ),
        CALCULATE (
            DISTINCTCOUNT ( fact_profitability_metrics[ukg_employee_id] ),
            REMOVEFILTERS ( dim_calendar ),
            DATESBETWEEN ( dim_calendar[date], _start, _start + 6 ),
            TREATAS (
                SUMMARIZE ( dim_hierarchy_master, dim_hierarchy_master[L1], dim_hierarchy_master[L2], dim_hierarchy_master[L3] ),
                fact_profitability_metrics[employee_L1], fact_profitability_metrics[employee_L2], fact_profitability_metrics[employee_L3]
            )
        ),
        CALCULATE (
            DISTINCTCOUNT ( fact_profitability_metrics[ukg_employee_id] ),
            REMOVEFILTERS ( dim_calendar ),
            DATESBETWEEN ( dim_calendar[date], _start, _start + 6 )
        )
    )
```

#### Headcount (Last Week) MoM %_app (NEW)

Description: `ADDED 2026-11-04 (Fabric app): Change in last-week headcount vs the same period one month earlier (numeric).`

```dax
VAR _lm = CALCULATE ( [Headcount (Last Week)_app], DATEADD ( dim_calendar[date], -1, MONTH ) )
RETURN DIVIDE ( [Headcount (Last Week)_app] - _lm, _lm )
```

## 10. Allocated FTE and time allocation (open items #6, #22, P3): APPLIED 2026-11-04

Ion (2026-11-04): FTE is **allocation FTE**, the logic of the original `Operational FTE % (Last Week)`, agreed with Adan. Not hours ÷ 40: people work night shifts and special schedules. Each person counts 1, split across projects by their share of that week's hours. Closes #6.

Validation of the originals (October 2026; independent check = per person, hours in the slice ÷ all their hours in Sun Oct 25 – Sat Oct 31, summed):

| Context | `Operational FTE % (Last Week)` | `Operational FTE (Last Week)` = `Allocated FTE (Last Week)_app` | Independent |
|---|---|---|---|
| All orgs | 1,562 | 1,562 | 1,561 |
| L1 = BPO | **1,562** (ignores the org filter: the SUMX is a variable, evaluated before the CALCULATE with TREATAS) | 992 | 992 |
| Project PAR-401-01 | 101.2 | 101.2 | 101.2 |

Both originals find the week with `year_week` (Monday ISO, #22: October counts Oct 26 – Nov 1). The person-level `FTE Time Allocation %` (behind `Time Allocation %_app`) only removes `dim_project` and master-hierarchy filters from its denominator, so with the app's project filter on `fact_profitability_metrics[project_key]` (no `dim_project` until #1) every person shows 100% (PAR-401-01, October 2026: 108 of 108 at 100%; 4 actually split their time).

`_app` changes (the originals are untouched; the Power BI report uses them), applied after Ion's approval (`State = Ready`) with the desktop `powerbi-modeling-mcp` (the project server hung 30 min and applied nothing). Re-run against the model measures with identical values: October 2026 1,561.0 / MoM 1.1666%; L1 = BPO 992.0; PAR-401-01 101.2; December 2025 1,326.0; time allocation of the top PAR-401-01 person 63.6364%.

| Measure | Action | Folder | Format |
|---|---|---|---|
| **Allocated FTE (Last Week)_app** | UPDATE | `_app\People` | `#,0.0` |
| **Time Allocation %_app** | UPDATE | `_app\People` | `0.0%` |

`Allocated FTE MoM %_app` follows automatically (nothing else uses these two).

- FTE: the same Sunday–Saturday week as `Headcount (Last Week)_app` (the week that holds the period's last day with hours); people iterated over that week (not the period, which missed 4 people in December 2025 who only logged Jan 1–3); employee-org mapping inside the CALCULATE so it applies.
- Time allocation: denominator = the person's hours in the period with every non-calendar filter removed (`ALLEXCEPT`); blank above person level.

### Validation (query-scoped, 2026-11-04)

| Context | Proposed FTE | Headcount (Last Week)_app | Independent |
|---|---|---|---|
| October 2026, all orgs | 1,561 (MoM +1.17%) | 1,561 | 1,561 |
| October 2026, L1 = BPO | 992 (MoM −1.20%) | 992 | 992 |
| October 2026, PAR-401-01 | 101.2 (MoM −2.89%) | 104 | 101.2 |
| Nov 2025 – Oct 2026, each month | equal to headcount every month (e.g. Dec 2025 1,326) | | |

Time allocation, PAR-401-01, October 2026: top person 224 h on the project of 352 h in the month = 63.6% (original 100%); three more at 18.2% (32 / 176, 36 / 198, 32 / 176).

### DAX

#### Allocated FTE (Last Week)_app (UPDATE)

Description: `FIXED 2026-11-04 (Fabric app): Allocation FTE in the Sunday–Saturday week that holds the last day with hours in the period: each person's hours in the context ÷ all their hours that week (a person totals 1); follows the master hierarchy through the employee org.`

```dax
VAR _last = CALCULATE ( MAX ( fact_profitability_metrics[transaction_date] ), ALLEXCEPT ( fact_profitability_metrics, dim_calendar ) )
VAR _start = _last - WEEKDAY ( _last, 1 ) + 1
RETURN
    IF (
        ISFILTERED ( dim_hierarchy_master[L1] ) || ISFILTERED ( dim_hierarchy_master[L2] ) || ISFILTERED ( dim_hierarchy_master[L3] ),
        CALCULATE (
            SUMX (
                CALCULATETABLE ( VALUES ( fact_profitability_metrics[ukg_employee_id] ), REMOVEFILTERS ( dim_calendar ), DATESBETWEEN ( dim_calendar[date], _start, _start + 6 ) ),
                VAR _emp = fact_profitability_metrics[ukg_employee_id]
                VAR _ctx = CALCULATE ( SUM ( fact_profitability_metrics[worked_hours] ), REMOVEFILTERS ( dim_calendar ), DATESBETWEEN ( dim_calendar[date], _start, _start + 6 ) )
                VAR _tot = CALCULATE ( SUM ( fact_profitability_metrics[worked_hours] ), REMOVEFILTERS ( fact_profitability_metrics ), fact_profitability_metrics[ukg_employee_id] = _emp, DATESBETWEEN ( dim_calendar[date], _start, _start + 6 ) )
                RETURN DIVIDE ( _ctx, _tot )
            ),
            TREATAS (
                SUMMARIZE ( dim_hierarchy_master, dim_hierarchy_master[L1], dim_hierarchy_master[L2], dim_hierarchy_master[L3] ),
                fact_profitability_metrics[employee_L1], fact_profitability_metrics[employee_L2], fact_profitability_metrics[employee_L3]
            )
        ),
        SUMX (
            CALCULATETABLE ( VALUES ( fact_profitability_metrics[ukg_employee_id] ), REMOVEFILTERS ( dim_calendar ), DATESBETWEEN ( dim_calendar[date], _start, _start + 6 ) ),
            VAR _emp = fact_profitability_metrics[ukg_employee_id]
            VAR _ctx = CALCULATE ( SUM ( fact_profitability_metrics[worked_hours] ), REMOVEFILTERS ( dim_calendar ), DATESBETWEEN ( dim_calendar[date], _start, _start + 6 ) )
            VAR _tot = CALCULATE ( SUM ( fact_profitability_metrics[worked_hours] ), REMOVEFILTERS ( fact_profitability_metrics ), fact_profitability_metrics[ukg_employee_id] = _emp, DATESBETWEEN ( dim_calendar[date], _start, _start + 6 ) )
            RETURN DIVIDE ( _ctx, _tot )
        )
    )
```

#### Time Allocation %_app (UPDATE)

Description: `FIXED 2026-11-04 (Fabric app): Share of a person's hours in the period that fall in the row's context (project, customer, org); blank above person level.`

```dax
IF (
    HASONEVALUE ( fact_profitability_metrics[ukg_employee_id] ),
    DIVIDE (
        SUM ( fact_profitability_metrics[worked_hours] ),
        CALCULATE ( SUM ( fact_profitability_metrics[worked_hours] ), ALLEXCEPT ( fact_profitability_metrics, dim_calendar, fact_profitability_metrics[ukg_employee_id] ) )
    )
)
```

## 11. Revenue per FTE on project-org allocation FTE (open item #8, P5): APPLIED 2026-11-05

Ion (2026-11-05, with Adan): FTE = `Operational FTE (Last Week)` (last week, not a month average: closes #8); revenue per FTE = Adan's `Revenue per FTE` (revenue ÷ that FTE); annualized = Adan's `Annualized Revenue per FTE` (× 12), "very important for Adan". The `_app` versions keep those formulas with two changes Ion approved: the Sunday–Saturday week (#22, like `Allocated FTE (Last Week)_app`) and, with an L1/L2/L3 selected, the FTE of the selected org's **projects** (project org), so revenue (financial org of the project) and FTE measure the same projects. The originals are untouched. Applied after Ion's approval of the DAX with the desktop `powerbi-modeling-mcp` (`State = Ready`); re-run against the model measures with identical values (October 2026: all 1,561.0 / $3,928.11 / $47,137.27; L1 = BPO 980.4 / $3,426.88 / MoM −2.0196%).

| Measure | Action | Folder | Format |
|---|---|---|---|
| **Allocated FTE (Last Week, Project Org)_app** | NEW | `_app\People` | `#,0.0` |
| **Revenue per FTE_app** | UPDATE | `_app\Yield` | `\$#,0;(\$#,0);\$#,0` |
| **Annualized Revenue per FTE_app** | UPDATE | `_app\Yield` | `\$#,0;(\$#,0);\$#,0` |

`Revenue per FTE MoM %_app` follows automatically. Nothing else uses these.

### Validation (query-scoped, 2026-11-05)

| Context | Revenue | FTE (project org) | Revenue per FTE | Annualized | MoM | Original (Monday week, employee org) |
|---|---|---|---|---|---|---|
| October 2026, all | $6,131,773 | 1,561 (= `Allocated FTE (Last Week)_app`) | $3,928 = 6,131,773 ÷ 1,561 | $47,137 | +0.48% | $3,926 / $47,107 |
| October 2026, L1 = BPO | $3,359,710 (= SUM `actual_revenue_usd`, Actual, `financial_L1` = BPO) | 980.4 (= independent per-person sum, Oct 25–31, combos in the hierarchy) | $3,427 | $41,123 | −2.02% (Sep $3,498) | $3,387 / $40,642 |

Caveat (#21): with the fact's own `project_L1` = BPO the FTE is 991.4; the 11.0 FTE gap is BPO / RCM / POD5, a project-org combo missing from `dim_hierarchy_master`. Until gold adds the project org to the hierarchy, project-org FTE under a filter misses those people (BPO revenue per FTE $3,427 instead of $3,389).

### DAX

#### Allocated FTE (Last Week, Project Org)_app (NEW)

Description: `ADDED 2026-11-05 (Fabric app): Allocation FTE in the last Sunday–Saturday week with hours, mapping the master hierarchy to the project org: the share of people's time on the selected org's projects. Without an org filter it equals Allocated FTE (Last Week)_app.`

```dax
VAR _last = CALCULATE ( MAX ( fact_profitability_metrics[transaction_date] ), ALLEXCEPT ( fact_profitability_metrics, dim_calendar ) )
VAR _start = _last - WEEKDAY ( _last, 1 ) + 1
RETURN
    IF (
        ISFILTERED ( dim_hierarchy_master[L1] ) || ISFILTERED ( dim_hierarchy_master[L2] ) || ISFILTERED ( dim_hierarchy_master[L3] ),
        CALCULATE (
            SUMX (
                CALCULATETABLE ( VALUES ( fact_profitability_metrics[ukg_employee_id] ), REMOVEFILTERS ( dim_calendar ), DATESBETWEEN ( dim_calendar[date], _start, _start + 6 ) ),
                VAR _emp = fact_profitability_metrics[ukg_employee_id]
                VAR _ctx = CALCULATE ( SUM ( fact_profitability_metrics[worked_hours] ), REMOVEFILTERS ( dim_calendar ), DATESBETWEEN ( dim_calendar[date], _start, _start + 6 ) )
                VAR _tot = CALCULATE ( SUM ( fact_profitability_metrics[worked_hours] ), REMOVEFILTERS ( fact_profitability_metrics ), fact_profitability_metrics[ukg_employee_id] = _emp, DATESBETWEEN ( dim_calendar[date], _start, _start + 6 ) )
                RETURN DIVIDE ( _ctx, _tot )
            ),
            TREATAS (
                SUMMARIZE ( dim_hierarchy_master, dim_hierarchy_master[L1], dim_hierarchy_master[L2], dim_hierarchy_master[L3] ),
                fact_profitability_metrics[project_L1], fact_profitability_metrics[project_L2], fact_profitability_metrics[project_L3]
            )
        ),
        [Allocated FTE (Last Week)_app]
    )
```

#### Revenue per FTE_app (UPDATE)

Description: `FIXED 2026-11-05 (Fabric app): Adan's Revenue per FTE (actual revenue ÷ last-week allocation FTE) on the Sunday–Saturday week and, with an org filter, the project org's FTE. Monthly context only.`

```dax
DIVIDE ( [Actual Revenue_app], [Allocated FTE (Last Week, Project Org)_app], 0 )
```

#### Annualized Revenue per FTE_app (UPDATE)

Description: `FIXED 2026-11-05 (Fabric app): Adan's Annualized Revenue per FTE (monthly revenue per FTE × 12) on the Sunday–Saturday week and, with an org filter, the project org's FTE. Valid for a single month only.`

```dax
DIVIDE ( [Actual Revenue_app], [Allocated FTE (Last Week, Project Org)_app], BLANK () ) * 12
```

## 12. Hours vs plan without plan (open item #26, P6): APPLIED 2026-11-06

`Hours vs Plan_app` is `[Synerion Hours_app] - [Planned Hours_app]`, so a week with no plan rows (most weeks of a Fixed Fee project) shows all its hours as a gap. Proposed: blank when the period has no plan. `Hours vs Plan %_app` is already blank without plan. Ion approved on 2026-11-06; updated in the Dev model with the Power BI modeling MCP (state Ready) and re-validated against the model measure: identical to the query-scoped values below. TMDL re-exported.

#### Hours vs Plan_app (UPDATE)

Description: `FIXED 2026-11-06 (Fabric app): Synerion minus planned hours; blank when the period has no plan hours. Project level only.`

```dax
IF ( NOT ISBLANK ( [Planned Hours_app] ), [Synerion Hours_app] - [Planned Hours_app] )
```

### Validation (query-scoped, 2026-11-06)

| Project | Week (Sun–Sat) | Current | Proposed |
|---|---|---|---|
| PAR-401-05 (Fixed Fee) | Oct 25–31 (no plan rows) | 13,554 | blank |
| PAR-401-01 | Nov 1–7, to date (holds the 1st) | 2,386 | 2,386 |
| UIP-101-01 (T&M) | Oct 25–31 | −32 | −32 |
| UIP-101-01 (T&M) | Nov 1–7, to date (no plan rows) | 40 | blank |

## 13. Weekly variance vs plan (P6 weekly trend): CREATED 2026-11-07

Ion asked for each week's variance against the plan on the P6 weekly trend (a segment from the plan to the hours with the % above it), as (hours − plan) ÷ plan with a sign. The model only had `Hours vs Plan %_app` (hours ÷ plan). Ion approved the DAX on 2026-11-07; created with the Power BI modeling MCP (state Ready) and re-validated against the model measure; TMDL re-exported.

#### Hours vs Plan Variance %_app (NEW)

Folder `_app\Projects` · format `+0.0%;-0.0%;0.0%`  
Description: `ADDED 2026-11-07 (Fabric app): (Synerion hours - plan hours) / plan hours; blank without plan hours. Project level only.`

```dax
DIVIDE ( [Hours vs Plan_app], [Planned Hours_app] )
```

### Validation (2026-11-07)

Query-scoped first, then against the model measure: identical, and equal to an independent `DIVIDE ( hours − plan, plan )` in all 15 project-weeks checked (UIP-101-01, MOS-401-09, PAR-401-05; Sep 27 – Oct 31 2026).

| Project · week (Sun–Sat) | Hours | Plan | Variance |
|---|---|---|---|
| UIP-101-01 (T&M) · Oct 25–31 | 388 | 419.6 | −7.5% |
| UIP-101-01 · Oct 11–17 | 264 | 488.4 | −45.9% |
| MOS-401-09 (Fixed Fee) · Oct 25–31 | 826.8 | 4.8 | +17,018.7% |
| PAR-401-05 (Fixed Fee) · Oct 4–10 | 13,394 | — | blank |

Fixed Fee weekly plans are tiny or absent (open item #26), so their variance is very large; read it on T&M projects.

### Update 2026-11-07: +100% for hours without plan, whole percents (Ion)

Ion asked that weeks with hours but no plan read as variance rather than blank, keeping the sign convention (more hours than plan is positive). Dividing by a zero plan has no value, so these weeks count as +100% (all their hours are unplanned); weeks with neither stay blank. Format changed to whole percents. Ion approved the DAX; updated in the Dev model (state Ready) and re-validated: identical to the query-scoped proposal in 21 project-weeks (KWP-401-02, UIP-101-01; Aug 16 – Nov 7 2026), unchanged for every week with plan. TMDL re-exported.

#### Hours vs Plan Variance %_app (UPDATE)

Format `+0%;-0%;0%`  
Description: `FIXED 2026-11-07 (Fabric app): (Synerion hours - plan hours) / plan hours; +100% when there are hours but no plan hours; blank with neither. Project level only.`

```dax
VAR _hours = [Synerion Hours_app]
VAR _plan = [Planned Hours_app]
RETURN
    IF (
        NOT ISBLANK ( _plan ) && _plan <> 0,
        DIVIDE ( _hours - _plan, _plan ),
        IF ( _hours > 0, 1 )
    )
```

| KWP-401-02 · week | Hours | Plan | Before | Now |
|---|---|---|---|---|
| Aug 23–29 | 4 | — | blank | +100% |
| Aug 30 – Sep 5 | — | 1 | −100% | −100% |
| Sep 27 – Oct 3 | 10 | 1 | +900% | +900% |
| Oct 4–10 | 13 | — | blank | +100% |

## 14. Project budget card (P6, PMs' request): CREATED 2026-11-12

Three PMs reviewed P6 with Ion on 2026-11-11 and asked for a quick project status card like their Smartsheet "Project Budget" widget: SOW (their name for the Backlog), Actual, Variance, % Actual, % Variance (their manual Forecast is not in the model and is left out). SOW, Actual, Variance and % Actual already existed (`Total Planned Revenue_app`, `Revenue Billed to Date_app`, `Revenue Left to Bill_app`, `Billing Progress %_app`); % Variance is new. Ion approved the DAX on 2026-11-12; created with the Power BI modeling MCP (state Ready), re-validated against the model; TMDL re-exported.

#### Revenue Left to Bill %_app (NEW)

Folder `_app\Projects` · format `0.0%`  
Description: `ADDED 2026-11-12 (Fabric app): Plan (Backlog) left to bill as a share of the whole plan (SOW). Whole project life.`

```dax
DIVIDE ( [Revenue Left to Bill_app], [Total Planned Revenue_app] )
```

### Validation (2026-11-12)

Query-scoped, then against the model measure: equal to 1 − `Billing Progress %_app` in every project checked.

| Project | SOW | Actual | Variance | % Actual | % Variance |
|---|---|---|---|---|---|
| UIP-101-01 | $2,770,379 | $2,674,979 | $95,399 | 96.6% | 3.4% |
| PAR-401-05 | $31,939,891 | $21,145,389 | $10,794,502 | 66.2% | 33.8% |
| KWP-401-02 | $126,000 | $21,000 | $105,000 | 16.7% | 83.3% |

## 15. Budget per person (P6 people × week, task 4.4): CREATED 2026-11-12

The PMs' people × week table needs each person's plan hours next to their Synerion hours. Plan lines carry the Auxis ID (`fact_revenue_metrics[employee_number]`, matched in gold, log 2026-11-12) and reach `dim_employee` through the **inactive** relationship `fact_revenue_metrics_employee_number_dim_employee_app`, so the existing report is unaffected; these measures activate it. Synerion hours already filter by person through the active `ukg_employee_id` relationship. Ion approved the DAX on 2026-11-12; created with the Power BI modeling MCP (state Ready); re-validated against the model; TMDL re-exported.

Unlike the project-level `Hours vs Plan_app` (blank without plan), the person-level difference counts a missing side as 0, as in the PMs' sheet: hours logged without plan are unplanned (+), plan not logged is negative. The table shows weeks up to the current one, so future weeks never read as −plan.

#### Planned Hours by Person_app (NEW)

Folder `_app\Projects` · format `#,0`

```dax
CALCULATE ( [Planned Hours_app], USERELATIONSHIP ( fact_revenue_metrics[employee_number], dim_employee[employee_number] ) )
```

#### Hours vs Plan by Person_app (NEW)

Folder `_app\Projects` · format `#,0;-#,0;0`

```dax
VAR _hours = [Synerion Hours_app]
VAR _plan = [Planned Hours by Person_app]
RETURN IF ( NOT ISBLANK ( _hours ) || NOT ISBLANK ( _plan ), COALESCE ( _hours, 0 ) - COALESCE ( _plan, 0 ) )
```

#### Hours vs Plan Variance % by Person_app (NEW)

Folder `_app\Projects` · format `+0%;-0%;0%`

```dax
VAR _hours = [Synerion Hours_app]
VAR _plan = [Planned Hours by Person_app]
RETURN IF ( NOT ISBLANK ( _plan ) && _plan <> 0, DIVIDE ( _hours - _plan, _plan ), IF ( _hours > 0, 1 ) )
```

#### Planned Hours Unassigned_app (NEW)

Folder `_app\Projects` · format `#,0` · group by `fact_revenue_metrics[resource_role]`

```dax
CALCULATE ( [Planned Hours_app], KEEPFILTERS ( fact_revenue_metrics[resource_match] IN { "role", "no_resource" } ) )
```

### Validation (2026-11-12)

Query-scoped first, then against the model measures: identical.

- UIP-101-01 (T&M), weeks of Oct 18 and Oct 25 2026: all 30 person × week cells equal an independent sum from the fact columns (Backlog `hours_quantity` by `employee_number`, Synerion `worked_hours` by `synerion_emp_id`). Examples: 60 h vs 31.3 plan → +28.7 / +92%; no hours vs 36.6 plan → −36.6 / −100%; 40 h with no plan → +40 / +100%.
- Decomposition: people + unassigned + services (`not_a_person`, #27) = `Planned Hours_app`. UIP-101-01 (Oct 18–31): 908 h, all people. PAR-401-02 (October): 1,134 h, all at role level (2 roles).
- Fixed Fee: the person's plan also lands in the week holding the 1st of the month (#26), so a weekly table shows the month's plan in one column on Fixed Fee projects.

## 16. PM app security, step A: PM column and access table (#4, #29, #30): APPLIED 2026-11-16

Approved by Ion on 2026-11-16 ("Sí, aplica el paso A"). Applied with the Power BI modeling MCP, then `dim_project` was refreshed through the API and the TMDL exported. The change only adds data: no measure or relationship changes, and no roles yet (step B).

- **`dim_project[project_manager_name]`:** a column the gold notebook writes (`add_project_manager`). It holds the PM per project key, choosing the active Project Ops project first, then the most recently created (#30). It's blank for the 5 keys without a Project Ops project.
- **`security_project_access_app`:** a new Direct Lake table on `gold.security_project_access`, hidden, with no relationships. Columns: `user_upn`, `project_key`, `reason` (`pm`, `manager`, `list_all`, `list_area`).

**Validated on the published model (2026-11-16, after the 15:56 gold run):**

| Check | Value |
|---|---|
| Access rows / users / keys | 1,439 / 49 / 313 (same as the gold log) |
| `dim_project` keys with a PM | 313 of 318 |
| iherrera@auxis.com | `pm` 18, `manager` 9 (Franklin Calderon's projects) |
| fcalderon2@auxis.com | `pm` 9 |
| PM of GOT-401-05 / WTA-401-01 / EVO-401-02 / PROMETHEUS | Iliak Herrera / Franklin Calderon / Marcelina Vanstrahlen / Adan Rivera Hernandez |
| Synerion hours, all vs through `dim_project` | 5,388,715.46 = 5,388,715.46 |

**Step B (roles), proposed and not applied:**
- `All company_app`: no filter.
- `Project access_app`, filter on `dim_project`:
  ```dax
  [project_key] IN CALCULATETABLE ( VALUES ( security_project_access_app[project_key] ), security_project_access_app[user_upn] = LOWER ( USERPRINCIPALNAME () ) )
  ```
- `Project access_app`, filter on `security_project_access_app`:
  ```dax
  [user_upn] = LOWER ( USERPRINCIPALNAME () )
  ```
- Prerequisite: the executive app's current viewers go into `All company_app` first.

## 17. PM app security, step B: roles (#29, #30): APPLIED 2026-11-16

Ion approved this on 2026-11-16 ("Sí, retómalos"). The roles exist but have **no members yet**; Ion adds them in Fabric (model → Security). Nobody outside the workspace Admins and Members uses the apps today, so creating the roles takes nobody's access away.

- `All company_app` (Read): no filter. For executives: Adan Rivera Hernandez (CFO).
- `Project access_app` (Read):
  - on `dim_project`:
    ```dax
    [project_key] IN CALCULATETABLE ( VALUES ( security_project_access_app[project_key] ), security_project_access_app[user_upn] = LOWER ( USERPRINCIPALNAME () ) )
    ```
  - on `security_project_access_app`:
    ```dax
    [user_upn] = LOWER ( USERPRINCIPALNAME () )
    ```
  - The `dim_project` filter reaches both facts through the existing relationships.

**Tested (2026-11-16, after the 16:24 gold run, which read the access list):**

| Check | Result |
|---|---|
| Role `Project access_app` on the session's own identity (not in the access table) | 0 projects, blank hours and revenue: the filter applies |
| Filter logic for iherrera@auxis.com | 27 projects, 43,350.80 h; sees GOT-401-05 and WTA-401-01 |
| Filter logic for fcalderon2@auxis.com | 9 projects, 7,497.78 h; sees WTA-401-01, not GOT-401-05 |
| Filter logic for adrivera@auxis.com (list, scope all) | 318 projects, 5,388,715.46 h (every hour) |

Impersonating a named user (`EffectiveUserName`) fails until that user has Read on the model. Once Ion shares the model, repeat the test as Iliak and Franklin, or use "Test as role" with "Other user" in the service.

## 18. Signed-in user's name and job title (PM app header): APPLIED 2026-11-16

Ion approved this on 2026-11-16 ("Sí, agrégala").

- **Gold:** `gold.app_user_profile` (gold notebook step 4c, `build_gold_app_user_profile`), one row per UPN.
  - `display_name` is the Dataverse resource name (e.g. "Iliak Herrera"), else the HR name.
  - `job_title` is the UKG job catalog title for the employee's job code (`hr.ukg_jobs_details.title` via `vw_dim_employee_details.job_code`). `ukg_employment_details.jobtitle` and the job history only had 50 titles.
- **Model:** `app_user_profile_app`, a hidden Direct Lake table with no relationships. Role `Project access_app` filters it with `[user_upn] = LOWER ( USERPRINCIPALNAME () )`, so a user can read only their own row.
- **App query** (`pm-app/src/queries/shell/user-profile.dax`):
  ```dax
  EVALUATE SELECTCOLUMNS ( FILTER ( app_user_profile_app, app_user_profile_app[user_upn] = LOWER ( USERPRINCIPALNAME () ) ), "Display Name", app_user_profile_app[display_name], "Job Title", app_user_profile_app[job_title] )
  ```

**Validated (2026-11-16):**
- 2,526 users, 2,525 with a job title.
- Adan Rivera: Chief Financial Officer. Ion San Lee: Sr. Applications Analyst. Iliak Herrera: Program Manager Sr. Franklin Calderon: Project Manager.
- With the role on an identity that has no profile, no row is visible.
- The first table refresh failed because the gold table didn't exist yet (the SQL endpoint hadn't been refreshed). After Ion refreshed it, the table refresh completed.


## 19. Pace to plan end (P6 act 4, PM app): CREATED 2026-11-16

Ion approved this on 2026-11-16 ("Sí, créalas"). Nine measures in `_Measures`, folder `_app\Pace`. They answer the PM's question "if we keep this pace, does the hours budget last until plan end?".

**How the app calls them:** one query with the project and the last 4 complete Sunday–Saturday weeks, from the viewer's local date, as a `dim_calendar[date]` range. "To date" is the last date of that range (last Saturday). No `TODAY()`.

| Measure | Format | Definition |
|---|---|---|
| `Hours Budget_app` | `#,0` | Whole-life plan hours (Backlog, `REMOVEFILTERS ( dim_calendar )`). **Blank if the project has any Fixed Fee Backlog row**: Fixed Fee plan hours are not Synerion hours (#26, #27; GOT-401-05 108 plan h vs 19,348 logged). Mixed T&M + Fixed Fee projects (3 on 2026-11-16) are blank too |
| `Hours To Date_app` | `#,0` | `[Synerion Hours_app]` from the start up to `MAX ( dim_calendar[date] )` |
| `Hours Budget Left_app` | `#,0;-#,0;0` | Budget − to date; negative when over budget |
| `Hours Budget Used %_app` | `0%` | To date ÷ budget |
| `Weekly Pace_app` | `#,0` | `[Synerion Hours_app]` ÷ number of `start_of_week_sun` weeks in the range |
| `Weeks To Plan End_app` | `#,0` | Days from the range end to `[Plan End Date_app]` ÷ 7; 0 when the plan has ended |
| `Pace Needed_app` | `#,0` | Budget left ÷ weeks to plan end; blank when the plan has ended or nothing is left |
| `Budget Runout Date_app` | `yyyy-mm-dd` | Range end + budget left ÷ pace × 7 days; blank when the plan has ended, nothing is left or the pace is 0 |
| `Weeks Before Plan End_app` | `#,0;-#,0;0` | Days from runout to plan end ÷ 7; positive = the budget runs out before plan end |

```dax
Hours Budget_app =
VAR _fixedFee = CALCULATE ( COUNTROWS ( fact_revenue_metrics ), REMOVEFILTERS ( dim_calendar ),
    fact_revenue_metrics[scenario] = "Backlog", fact_revenue_metrics[revenue_type] = "Fixed Fee" )
RETURN IF ( ISBLANK ( _fixedFee ), CALCULATE ( [Planned Hours_app], REMOVEFILTERS ( dim_calendar ) ) )

Hours To Date_app =
VAR _asOf = MAX ( dim_calendar[date] )
RETURN CALCULATE ( [Synerion Hours_app], REMOVEFILTERS ( dim_calendar ), dim_calendar[date] <= _asOf )

Hours Budget Left_app = IF ( NOT ISBLANK ( [Hours Budget_app] ), [Hours Budget_app] - [Hours To Date_app] )

Hours Budget Used %_app = DIVIDE ( [Hours To Date_app], [Hours Budget_app] )

Weekly Pace_app = DIVIDE ( [Synerion Hours_app], COUNTROWS ( VALUES ( dim_calendar[start_of_week_sun] ) ) )

Weeks To Plan End_app =
VAR _asOf = MAX ( dim_calendar[date] )
VAR _end = [Plan End Date_app]
RETURN IF ( NOT ISBLANK ( _end ), MAX ( 0, DATEDIFF ( _asOf, _end, DAY ) / 7 ) )

Pace Needed_app =
VAR _left = [Hours Budget Left_app]
VAR _weeks = [Weeks To Plan End_app]
RETURN IF ( _left > 0 && _weeks > 0, DIVIDE ( _left, _weeks ) )

Budget Runout Date_app =
VAR _asOf = MAX ( dim_calendar[date] )
VAR _left = [Hours Budget Left_app]
VAR _pace = [Weekly Pace_app]
RETURN IF ( _left > 0 && _pace > 0 && [Weeks To Plan End_app] > 0, _asOf + INT ( _left / _pace * 7 ) )

Weeks Before Plan End_app =
VAR _runout = [Budget Runout Date_app]
VAR _end = [Plan End Date_app]
RETURN IF ( NOT ISBLANK ( _runout ) && NOT ISBLANK ( _end ), DATEDIFF ( _runout, _end, DAY ) / 7 )
```

**Validated (2026-11-16, window 2026-10-18 to 2026-11-14, model measures; all 9 valid in `INFO.MEASURES()`):**

| Project | Budget h | To date h | Left h | Used | Pace h/wk | Weeks to end | Needed h/wk | Runout | Weeks before end |
|---|---|---|---|---|---|---|---|---|---|
| ALK-401-01 (T&M) | 8,617 | 6,400 | 2,217 | 74% | 150 | 30 | 74 | 2027-02-25 | 15 |
| WTA-401-01 (plan ended 2026-10-30) | 3,285 | 1,716 | 1,569 | 52% | 141 | 0 | blank | blank | blank |
| UIP-101-01 (plan ended 2026-10-30) | 71,745 | 69,743 | 2,002 | 97% | 338 | 0 | blank | blank | blank |
| GOT-401-05, EVO-401-02, PAR-401-05 (Fixed Fee) | blank | 19,348 / 13,409 / 1,313,731 | blank | blank | 173 / 176 / 13,326 | 2 / 76 / 81 | blank | blank | blank |

Independent check: plain `SUM ( worked_hours )` to 2026-11-14, `SUM ( hours_quantity )` for Backlog and the 4-week sum ÷ 4 equal the measures (ALK-401-01: 6,400, 8,617, 150).

**Correction (2026-11-16):** the first validation reported 11 weeks before plan end for ALK-401-01. The right value is **15** (2027-02-25 to 2027-06-11 = 106 days). The 11 came only from the one combined validation query (`ADDCOLUMNS` over six projects plus the check columns); the same measure gives 15 in every other shape, including the app's query, and the same validation without the check columns. If it ever reappears, compare against `DATEDIFF` run on its own.

**App queries** (`pm-app/src/queries/projects/`): `projects-pace.dax` (one row: the nine measures and `[Plan End Date_app]`, with the project and the last 4 complete weeks) and `projects-pace-weeks.dax` (`[Hours To Date_app]` per `dim_calendar[start_of_week_sun]` over the last 26 complete weeks, for the burn-up). Both run on the published model on 2026-11-16: ALK-401-01 one row (8,617 / 6,400 / 150 / 74 / 2027-02-25 / 15) and 26 weeks (2,568 on the week of 2026-05-17 up to 6,400 on the week of 2026-11-08); GOT-401-05 budget blank.

## 20. Matrix hours: Project Ops for integrated weeks, Synerion after (P6 matrix): CREATED 2026-11-16

Ion approved this on 2026-11-16 ("Sí, créalas"). The P6 matrix shows what is billed: once the weekly integration has posted a week to Project Operations, that week uses the T&M hours in Project Ops (which can carry adjustments made only there); weeks not integrated yet, the current week always included, use Synerion. Fixed Fee projects keep Synerion (Project Ops has no hours of work for them: GOT-401-05, October 2026, 4 h in Project Ops vs 701 h in Synerion). Three measures in `_Measures`, folder `_app\Projects`.

```dax
Matrix Hours_app =                                  -- #,0
VAR _cutoff = [Last Revenue Date_app]               -- last day with T&M actuals (follows the integration)
VAR _fixedFee = CALCULATETABLE ( VALUES ( fact_revenue_metrics[project_key] ), REMOVEFILTERS ( dim_calendar ),
    fact_revenue_metrics[scenario] = "Backlog", fact_revenue_metrics[revenue_type] = "Fixed Fee" )
RETURN
    SUMX (
        VALUES ( dim_calendar[start_of_week_sun] ),
        VAR _week = dim_calendar[start_of_week_sun]
        VAR _ff = CALCULATE ( [Synerion Hours_app], KEEPFILTERS ( TREATAS ( _fixedFee, fact_profitability_metrics[project_key] ) ) )
        VAR _billed = CALCULATE ( SUM ( fact_revenue_metrics[hours_quantity] ),
            fact_revenue_metrics[scenario] = "Actual", fact_revenue_metrics[revenue_type] = "T&M",
            USERELATIONSHIP ( fact_revenue_metrics[employee_number], dim_employee[employee_number] ),
            KEEPFILTERS ( NOT fact_revenue_metrics[project_key] IN _fixedFee ) )
        RETURN IF ( _week <= _cutoff,
            IF ( NOT ISBLANK ( _ff ) || NOT ISBLANK ( _billed ), COALESCE ( _ff, 0 ) + COALESCE ( _billed, 0 ) ),
            CALCULATE ( [Synerion Hours_app] ) )
    )

Matrix Hours vs Plan by Person_app =               -- #,0;-#,0;0
VAR _hours = [Matrix Hours_app]
VAR _plan = [Planned Hours by Person_app]
RETURN IF ( NOT ISBLANK ( _hours ) || NOT ISBLANK ( _plan ), COALESCE ( _hours, 0 ) - COALESCE ( _plan, 0 ) )

Matrix Hours vs Plan Variance % by Person_app =    -- +0%;-0%;0%
VAR _hours = [Matrix Hours_app]
VAR _plan = [Planned Hours by Person_app]
RETURN IF ( NOT ISBLANK ( _plan ) && _plan <> 0, DIVIDE ( _hours - _plan, _plan ), IF ( _hours > 0, 1 ) )
```

Rules and notes:
- A week is integrated when its Sunday is on or before `[Last Revenue Date_app]` (2026-11-06 on 2026-11-16, so the week of Nov 1 is in Project Ops and the week of Nov 8 is not; after Tuesday's integration the date moves to Nov 13 and Nov 8 switches by itself).
- In an integrated week, hours logged in Synerion but not billed (for example a holiday) don't count: the matrix shows what Project Ops bills.
- Mixed T&M + Fixed Fee projects count as Fixed Fee (Synerion), the same rule as `Hours Budget_app`.

**Validated (2026-11-16, model measures; all 3 valid in `INFO.MEASURES()`):**

| Project | Week | Synerion | Project Ops T&M | Matrix |
|---|---|---|---|---|
| APA-401-04 | Oct 11 | 128 | 112 | 112 |
| APA-401-04 | Nov 1 | 144 | 120 | 120 |
| APA-401-04 | Nov 8 | 120 | — | 120 (not integrated) |
| ALK-401-01 | Oct 4 – Nov 1 | 160 | 160 | 160 |
| GOT-401-05 (Fixed Fee) | Nov 1 | 196 | — | 196 |

By person, APA-401-04, week of Oct 11: Alejandro Nino 48 Synerion → 40 billed (8 h Holiday on Oct 12 not billed), Daniela Uribe 48 → 40, Olga Yate 32 → 32; sum 112 = the project row.

**App queries:** `projects-people-weeks.dax`, `projects-project-weeks.dax` and `projects-projects-weeks.dax` return `[Matrix Hours_app]` as Hours (with the Matrix diff and variance), plus `SynerionHours` and `BilledVsSynerion` (matrix minus Synerion, computed in the query) for the tooltip; the people query also returns `FromProjectOps` (1 when the cell is an integrated week of a non-Fixed Fee project). `projects-billed-through.dax` returns `[Last Revenue Date_app]` for the header and legend.

**Fixed 2026-12-08: every Actual revenue type, not only T&M.** Ion (MOS-401-09, Andres Cruz, week of Nov 8: the matrix showed 0 of 6 while `fact_financials_unified` had 8 Actual hours): Project Ops hours must reconcile with the financials, month-end adjustments included ("debemos estar siempre cuadrados"). Some T&M-style projects post their Actuals as `Rev Rec` (45,545 h in 2026, 30 projects, every row with an employee) and month-end corrections come as `Manual Adjustment`; the `revenue_type = "T&M"` filter hid both. `_billed` now counts every Actual row of the person on a project without a Fixed Fee plan; Fixed Fee projects still use Synerion (their Actuals are units, not hours of work). Applied with the Power BI modeling MCP after Ion's "Yes, apply it"; description starts `FIXED 2026-12-08 (Fabric app)`.

```dax
VAR _billed = CALCULATE ( SUM ( fact_revenue_metrics[hours_quantity] ),
    fact_revenue_metrics[scenario] = "Actual",                          -- no revenue_type filter since 2026-12-08
    USERELATIONSHIP ( fact_revenue_metrics[employee_number], dim_employee[employee_number] ),
    KEEPFILTERS ( NOT fact_revenue_metrics[project_key] IN _fixedFee ) )
```

Validated 2026-12-08 on the model measures (valid in `INFO.MEASURES()`), against a plain `SUM ( hours_quantity )` of every Actual type:

| Case | Synerion | `Matrix Hours_app` | `Billed Hours by Person_app` | Source, all Actual types |
|---|---|---|---|---|
| MOS-401-09, Andres Cruz, week of Nov 8 | 40 | 8 | 8 | 8 |
| MOS-401-09, Andres Cruz, week of Oct 25 | 40 | 40 | 40 | 40 |
| MOS-401-09, project, Sep 20 – Nov 28 | 5,001 | 2,966 | 2,966 | 2,966 |
| GTA-401-02, project, Sep 20 – Nov 28 (T&M, unchanged) | 3,189 | 3,141 | 3,141 | 3,141 |
| GTA-101-03, person 3523, week of Nov 22 (reversal) | — | −136 | −136 | −136 |
| GTA-101-03, project, week of Nov 22 | — | −266 | −266 | −266 |
| MOS-401-10 (Fixed Fee), November | 1,107 | 1,107 (Synerion) | — | 37 (units, left out) |

A negative cell is a month-end reversal in Project Ops; the matrix shows it as posted, so the app always adds up to the financials.

## 21. Project Ops vs Synerion hours (P6 reconciliation matrix, 6.10): CREATED 2026-11-16

Ion approved this on 2026-11-16 ("Sí, créala"). A second matrix in act 2, identical in layout to the budget matrix, compares the T&M hours billed in Project Ops with the hours logged in Synerion, only in weeks the integration has posted, to find adjustments and integration problems. Four measures in `_Measures`, folder `_app\Projects`.

```dax
Billed Hours by Person_app =                       -- #,0
CALCULATE ( SUM ( fact_revenue_metrics[hours_quantity] ),
    fact_revenue_metrics[scenario] = "Actual", fact_revenue_metrics[revenue_type] = "T&M",
    USERELATIONSHIP ( fact_revenue_metrics[employee_number], dim_employee[employee_number] ) )

Synerion Hours Integrated_app =                    -- #,0
VAR _cutoff = [Last Revenue Date_app]
RETURN SUMX ( VALUES ( dim_calendar[start_of_week_sun] ),
    IF ( dim_calendar[start_of_week_sun] <= _cutoff, CALCULATE ( [Synerion Hours_app] ) ) )

Billed vs Synerion Hours_app =                     -- #,0;-#,0;0
VAR _billed = [Billed Hours by Person_app]
VAR _syn = [Synerion Hours Integrated_app]
RETURN IF ( NOT ISBLANK ( _billed ) || NOT ISBLANK ( _syn ), COALESCE ( _billed, 0 ) - COALESCE ( _syn, 0 ) )

Billed vs Synerion %_app =                         -- +0%;-0%;0%
VAR _syn = [Synerion Hours Integrated_app]
RETURN IF ( NOT ISBLANK ( _syn ) && _syn <> 0, DIVIDE ( [Billed vs Synerion Hours_app], _syn ),
    IF ( [Billed Hours by Person_app] > 0, 1 ) )
```

**App queries** (`pm-app/src/queries/projects/projects-reconcile-*.dax`): people x week, the total row and project x week (aggregated view), with the budget matrix's column names (Hours = Project Ops, PlannedHours = Synerion, Diff, Variance). They leave Fixed Fee projects out with a filter argument (`EXCEPT` of the projects with Backlog Fixed Fee rows), because Project Ops has no hours of work for them (`08` § 20).

**Validated (2026-11-16, model measures; all 4 valid in `INFO.MEASURES()`):** APA-401-04, weeks of Oct 4 – Nov 1: project 552 billed vs 592 Synerion (−40; Oct 11 −16, Nov 1 −24); Alejandro Nino 200 vs 216 (8 h Holidays on Oct 12 and in the week of Nov 1 not billed); week of Nov 8 blank (not integrated). Whole history: Alejandro Nino has 80 h billed in the weeks of Aug 30 and Sep 6 with no Synerion hours on this project: the kind of integration difference the matrix is for. GOT-401-05 (Fixed Fee) is left out.

**Fixed 2026-12-08:** `Billed Hours by Person_app` counts every Actual revenue type (`Rev Rec` and `Manual Adjustment` too), like `Matrix Hours_app` (§ 20), and leaves Fixed Fee projects out by itself, so it is the same number as the matrix in integrated weeks wherever it is used (the reconciliation matrix, the weekly chart's Project Ops bar, the KPIs). Validated values in § 20.

```dax
Billed Hours by Person_app =                       -- #,0
VAR _fixedFee = CALCULATETABLE ( VALUES ( fact_revenue_metrics[project_key] ), REMOVEFILTERS ( dim_calendar ),
    fact_revenue_metrics[scenario] = "Backlog", fact_revenue_metrics[revenue_type] = "Fixed Fee" )
RETURN CALCULATE ( SUM ( fact_revenue_metrics[hours_quantity] ),
    fact_revenue_metrics[scenario] = "Actual",
    USERELATIONSHIP ( fact_revenue_metrics[employee_number], dim_employee[employee_number] ),
    KEEPFILTERS ( NOT fact_revenue_metrics[project_key] IN _fixedFee ) )
```

## 22. Revenue projection to plan end (P6 act 4, Guille's idea): CREATED 2026-11-17

Guille (PM and PM supervisor) asked for a chart in "What comes next" showing how the project is doing so far plus the Backlog of the weeks ahead, in dollars, to see whether the project will go over the SOW or fall short. Same rule as the matrix hours (`08` § 20): weeks already integrated into Project Operations use Actual revenue, later weeks use the Backlog. T&M projects only: Fixed Fee revenue is posted by month and with future dates (#17, #26), so the weekly rule doesn't hold for it (same choice as the hours pace, § 19). Ion approved the DAX on 2026-11-17 ("Sí, créalas"). Ten measures in `_Measures`, folder `_app\Revenue Projection`.

```dax
Revenue Actual then Backlog_app =                  -- $#,0
VAR _cutoff = [Last Revenue Date_app]
VAR _fixedFee = CALCULATETABLE ( VALUES ( fact_revenue_metrics[project_key] ), REMOVEFILTERS ( dim_calendar ),
    fact_revenue_metrics[scenario] = "Backlog", fact_revenue_metrics[revenue_type] = "Fixed Fee" )
RETURN CALCULATE (
    SUMX ( VALUES ( dim_calendar[start_of_week_sun] ),
        IF ( dim_calendar[start_of_week_sun] <= _cutoff, [Actual Revenue_app], [Planned Revenue_app] ) ),
    KEEPFILTERS ( NOT fact_revenue_metrics[project_key] IN _fixedFee ) )

Planned Revenue for Projection_app =               -- $#,0; same _fixedFee
CALCULATE ( [Planned Revenue_app], KEEPFILTERS ( NOT fact_revenue_metrics[project_key] IN _fixedFee ) )

Revenue SOW for Projection_app   = CALCULATE ( [Planned Revenue for Projection_app], REMOVEFILTERS ( dim_calendar ) )
Revenue Projected at End_app     = CALCULATE ( [Revenue Actual then Backlog_app], REMOVEFILTERS ( dim_calendar ) )
Revenue Billed to Cutoff_app     = VAR _cutoff = [Last Revenue Date_app] RETURN CALCULATE ( [Revenue Actual then Backlog_app],
    REMOVEFILTERS ( dim_calendar ), dim_calendar[start_of_week_sun] <= _cutoff )
Revenue Backlog Ahead_app        = VAR _cutoff = [Last Revenue Date_app] RETURN CALCULATE ( [Revenue Actual then Backlog_app],
    REMOVEFILTERS ( dim_calendar ), dim_calendar[start_of_week_sun] > _cutoff )

Revenue Projected vs SOW_app =                     -- $#,0;-$#,0;$0 (positive = over the SOW)
VAR _p = [Revenue Projected at End_app]
VAR _s = [Revenue SOW for Projection_app]
RETURN IF ( NOT ISBLANK ( _p ) || NOT ISBLANK ( _s ), COALESCE ( _p, 0 ) - COALESCE ( _s, 0 ) )
Revenue Projected vs SOW %_app = DIVIDE ( [Revenue Projected vs SOW_app], [Revenue SOW for Projection_app] )  -- +0%;-0%;0%

Revenue Actual then Backlog Cumulative_app =       -- chart: billed, then projection
VAR _week = MAX ( dim_calendar[start_of_week_sun] )
RETURN CALCULATE ( [Revenue Actual then Backlog_app], REMOVEFILTERS ( dim_calendar ), dim_calendar[start_of_week_sun] <= _week )
Planned Revenue Cumulative_app =                   -- chart: plan line
VAR _week = MAX ( dim_calendar[start_of_week_sun] )
RETURN CALCULATE ( [Planned Revenue for Projection_app], REMOVEFILTERS ( dim_calendar ), dim_calendar[start_of_week_sun] <= _week )
```

**Validated (2026-11-17, cutoff Nov 6, model measures; all 10 valid in `INFO.MEASURES()`):**

| Project | SOW | Billed to cutoff | Backlog ahead | Projected at end | vs SOW |
|---|---:|---:|---:|---:|---:|
| MOS-401-09 | 276,367 | 261,362 | 40,167 | 301,529 | +25,162 (+9.1%) |
| ALK-401-01 | 190,180 | 138,837 | 56,608 | 195,446 | +5,266 (+2.8%) |
| APA-401-04 | 142,976 | 10,711 | 107,234 | 117,946 | −25,031 (−17.5%) |
| GOT-401-05 (Fixed Fee) | blank | blank | blank | blank | blank |
| All T&M projects | 28,407,940 | 24,471,638 | 4,886,136 | 29,357,774 | +949,835 (+3.3%) |

Independent check: plain sums over `fact_revenue_metrics` for the T&M projects give the same 24,471,638 (Actual dated through Nov 7, the cutoff week's Saturday), 4,886,136 (Backlog after) and 28,407,940 (all Backlog); no T&M Actual is dated after the cutoff week, so the weekly rule drops nothing. For T&M projects Billed = `Revenue Billed to Date_app` and SOW = `Total Planned Revenue_app`. MOS-401-09 cumulative series: week of Nov 1 = 261,362 (= billed), then 272,002, 275,682, 279,247 with the Backlog.

**Caveats:** T&M projects are $28.4 M of the $228.5 M SOW (most revenue is Fixed Fee). The cutoff is `Last Revenue Date_app`, which runs under row-level security (#33): fixing that measure fixes these ten.

## 23. Revenue by person (P6 act 3): CREATED 2026-11-17

Ion asked for the detail of revenue by person under Revenue by month vs Backlog, for T&M projects (Fixed Fee projects bill by service line, not by person), with "To date" and "Whole project" views. Ion approved the DAX on 2026-11-17 ("Sí, créalas"). Four measures in `_Measures`, folder `_app\Projects`.

```dax
Actual Revenue by Person_app  = CALCULATE ( [Actual Revenue_app],  USERELATIONSHIP ( fact_revenue_metrics[employee_number], dim_employee[employee_number] ) )   -- $#,0
Planned Revenue by Person_app = CALCULATE ( [Planned Revenue_app], USERELATIONSHIP ( fact_revenue_metrics[employee_number], dim_employee[employee_number] ) )   -- $#,0

Revenue Execution % by Person_app =                -- 0%; same rules as the executives' % Execution (Revenue vs Plan %_app)
VAR _Actuals = COALESCE ( [Actual Revenue by Person_app], 0 )
VAR _Backlog = [Planned Revenue by Person_app]
RETURN SWITCH ( TRUE (),
    _Actuals = 0 && _Backlog = 0, BLANK (),
    _Actuals < 0 && _Backlog = 0, 0,
    _Actuals > 0 && _Backlog = 0, 1,
    DIVIDE ( _Actuals, _Backlog ) )

Planned Revenue Unassigned_app = CALCULATE ( [Planned Revenue_app], KEEPFILTERS ( fact_revenue_metrics[resource_match] IN { "role", "no_resource" } ) )   -- $#,0
```

**App queries** (`pm-app/src/queries/projects/projects-revenue-by-person.dax`, `projects-revenue-unassigned.dax`): "To date" = dates through the Saturday of the week that holds `[Last Revenue Date_app]` (the cutoff the matrix and the projection use), as a query filter (`DATESBETWEEN ( dim_calendar[date], BLANK (), _cutoffWeekEnd )`); "Whole project" = no date filter.

**Validated (2026-11-17, MOS-401-09, model measures; all 4 valid in `INFO.MEASURES()`):** billed by person sums to $261,362 = plain sum of Actual lines with an Auxis ID (both views); people Backlog $229,905 + unassigned (roles) $46,462 = the $276,367 SOW. Iliak Herrera 78% to date ($24,974 of $32,200) vs 38% of the whole project ($64,975); Erick Angulo 140% to date; 20 people bill with no Backlog line of their own (100%, "No plan"); roles Systems Engineer Sr, Systems Engineer and IT Manager planned with no person. Found: the Project Ops line "Alejandro Garita" ($14,940 plan) maps by Auxis ID to Gustavo Cervantes, who has billed nothing (to check with the PMO).

## 24. Integration dates outside row-level security (open item #33): FIXED 2026-11-19

Under `Project access_app`, `REMOVEFILTERS()` doesn't lift row-level security, so `Last Revenue Date_app` returned the last T&M date of the viewer's own projects (Ion, 10 BPO projects: 2026-04-23; Iliak: around June) instead of the integration date, and every page cut its revenue there. Gold (`build_gold_refresh_info`, deployed by Ion 2026-11-19) now writes the global dates to `gold.info_gold_profitability_refresh`, a table with no relationship to `dim_project`, so the role doesn't filter it. Applied after Ion's approval; both measures `State = Ready`.

**Columns added** to `info_gold_profitability_refresh` (Direct Lake source columns, hidden, not calculated): `LastRevenueDate_app` (source `LastRevenueDate`) and `LastSynerionDate_app` (source `LastSynerionDate`).

### Last Revenue Date_app (fixed)

```dax
VAR _global = MAX ( info_gold_profitability_refresh[LastRevenueDate_app] )
RETURN
    IF (
        NOT ISBLANK ( _global ),
        _global,
        CALCULATE (
            MAX ( fact_revenue_metrics[transaction_date] ),
            fact_revenue_metrics[scenario] = "Actual",
            fact_revenue_metrics[revenue_type] = "T&M",
            REMOVEFILTERS ()
        )
    )
```

### Last Synerion Date_app (fixed)

```dax
VAR _global = MAX ( info_gold_profitability_refresh[LastSynerionDate_app] )
RETURN IF ( NOT ISBLANK ( _global ), _global, CALCULATE ( MAX ( fact_profitability_metrics[transaction_date] ), REMOVEFILTERS () ) )
```

**Validated (2026-11-19):** without a role, gold columns = old global measures (2026-11-14 revenue, 2026-11-18 Synerion). Impersonating `isanlee@auxis.com` with `Project access_app` (10 projects): 2026-11-14 and 2026-11-18 (was 2026-04-23 for revenue). Impersonating Iliak was refused by the service (no permission to impersonate that user), so his case is to confirm in the app.

## 25. Project History (PM app, build plan 6.19, open item #31): CREATED 2026-12-02

Ion approved the two measures ("Sí, créalas", 2026-12-02); created on the published model with the Power BI modeling MCP and exported to `model/definition`. The three `dim_project` columns were added the same day after Ion's gold deploy (288 Active, 5 Not in Project Ops, 9 Closed by PM, 18 Inactive keys); see the `04` log for the Edit tables incident. The app code that reads them is built on `feat/project-status`; nothing is released until the columns exist.

**Columns** (Direct Lake, from gold `add_project_manager`, deployed by Ion first; hidden: no; not calculated): on `dim_project`, `project_status` (Active / Closed), `project_status_reason` (Active / Closed by PM / Inactive / Not in Project Ops) and `project_finish_date` (date, planned `msdyn_finish` of the Project Ops record that gives the PM). Folder: none (dimension columns, like `project_manager_name`).

### Project Last Hours Date_app

The project's last day with Synerion hours, whatever dates the page filters. Folder `_app\Projects` · format `yyyy-mm-dd`.

```dax
CALCULATE ( MAX ( fact_profitability_metrics[transaction_date] ), REMOVEFILTERS ( dim_calendar ) )
```

### Project Last Billed Date_app

The project's last day with Actual revenue (all revenue types), whatever dates the page filters. Can be after today: Accounting dates some Actual lines in the future (log 2026-11-24); the app never reads a page past today. Folder `_app\Projects` · format `yyyy-mm-dd`.

```dax
CALCULATE ( MAX ( fact_revenue_metrics[transaction_date] ), KEEPFILTERS ( fact_revenue_metrics[scenario] = "Actual" ), REMOVEFILTERS ( dim_calendar ) )
```

Unlike `Last Synerion Date_app` and `Last Revenue Date_app` (§ 24: the global integration dates, outside row-level security), these follow the project filter.

**Checked on the published model (2026-12-02), first as `DEFINE MEASURE`, then the created measures (same values):** PEP-402-06 (closed by its PM) 2025-01-17 / 2025-01-17, 640 h, SOW blank, Billed $0; CAT-401-01 2025-03-14 / 2025-03-14, Billed $21,451.67, SOW blank; GT-Securit (inactive) 2026-12-01 / blank, 1,082.83 h; KWP-401-01 (active) 2026-12-01 / 2026-11-27. The whole `projects-history.dax` ran with these and the existing measures (without the two new `dim_project` columns, which don't exist yet).

## 26. Weekly hours vs budget, like with like (PM app, P6 weekly chart): CREATED 2026-12-08

Ion approved the two measures ("Yes, create them", 2026-12-08) after the option A mockups; created on the published model with the Power BI modeling MCP (state valid) and exported to `model/definition`. Why: in aggregate views the chart compared all Synerion hours with a Backlog line that included the Fixed Fee plan, posted on the 1st of the month in quantities that are not Synerion hours (#26/#27). In the whole company about 82% of Synerion hours (week of 2026-11-22) are on projects with a Fixed Fee plan.

### Planned Hours T&M_app

Plan (Backlog) hours of the T&M lines only: the same lines `Billed Hours by Person_app` counts in Project Ops. By line, not by project, so the 3 projects with both T&M and Fixed Fee plan keep their T&M part. Folder `_app\Hours` · format `#,0`.

```dax
CALCULATE ( [Planned Hours_app], KEEPFILTERS ( fact_revenue_metrics[revenue_type] = "T&M" ) )
```

### Synerion Hours Fixed Fee_app

Synerion hours of projects with a Fixed Fee plan (any Backlog Fixed Fee row, the rule of `Hours Budget_app` and `Matrix Hours_app`). Synerion hours carry no revenue type, so this one goes by project. Folder `_app\Hours` · format `#,0`.

```dax
VAR _fixedFee =
    CALCULATETABLE (
        VALUES ( fact_revenue_metrics[project_key] ),
        REMOVEFILTERS ( dim_calendar ),
        fact_revenue_metrics[scenario] = "Backlog",
        fact_revenue_metrics[revenue_type] = "Fixed Fee"
    )
RETURN
    CALCULATE ( [Synerion Hours_app], KEEPFILTERS ( TREATAS ( _fixedFee, fact_profitability_metrics[project_key] ) ) )
```

**Checked on the published model (2026-12-08), first as `DEFINE MEASURE`, then the created measures (same values), each against a plain `SUM`:**

| Scope | Planned Hours T&M_app | SUM T&M Backlog `hours_quantity` | Synerion Hours Fixed Fee_app | SUM `worked_hours`, Fixed Fee keys | Synerion Hours_app |
|---|---|---|---|---|---|
| ITO (project L1), November 2026 | 512 | 512 | 46,117 | 46,117 | 57,454 |
| All projects, week of 2026-11-22 | 4,663 | 4,663 | 49,937 | 49,937 | 60,969 |

Projects with Backlog: 118 with a Fixed Fee plan, 135 with a T&M plan, 3 with both.

## 27. Employee photo in the PM app avatar: APPLIED 2026-12-09

Ion approved this on 2026-12-09 ("Yes, apply it"). Alejandro loaded the employee photos into the Corp lakehouse (`hr.employee_photos`).

- **Source:** `hr.employee_photos`, one row per UPN (lowercase `@auxis.com`, the same as `USERPRINCIPALNAME()`). Columns `upn`, `photo_data_uri`, `has_photo`, `photo_size`, `loaded_at_utc`. The photo is a 96x96 image as a ready `data:image/jpeg;base64,...` URI (one PNG); `photo_data_uri` is NULL exactly when `has_photo` = 0 (checked on Ion's 100-row sample).
- **Model:** `employee_photos_app`, a hidden Direct Lake table (`schemaName: hr`, `entityName: employee_photos`) with only `upn` and `photo_data_uri` (hidden), no relationships. `has_photo` is left out: a blank URI says the same, and its Delta type wasn't known, and a wrong type would break Direct Lake framing. Both roles filter it with `[upn] = LOWER ( USERPRINCIPALNAME () )`: `Project access_app` and also `All company_app` (which otherwise has no filter), so even executives read only their own photo. Photos are HR data.
- **App query** (`pm-app/src/queries/shell/user-photo.dax`), separate from the profile so a missing photo never hides the name:
  ```dax
  EVALUATE SELECTCOLUMNS ( FILTER ( employee_photos_app, employee_photos_app[upn] = LOWER ( USERPRINCIPALNAME () ) && NOT ISBLANK ( employee_photos_app[photo_data_uri] ) ), "Photo", employee_photos_app[photo_data_uri] )
  ```
- **App:** the avatar shows the photo only for a base64 `data:image/(jpeg|png|webp|gif)` value (`pm-app/src/lib/photo-uri.ts`); otherwise, while it loads, or if the image fails to load, the initials.

**Checked on the published model (2026-12-09):**
- 1,721 rows, 1,721 distinct UPNs, none with capitals, all of them in `app_user_profile_app` (2,580 profiles).
- 754 with a photo: 753 JPEG and 1 PNG, every base64 body whole (length a multiple of 4). Longest value 30,314 characters (the PNG), under the Direct Lake string limit of about 32,000; the JPEGs are all under 10,000.
- `All company_app` impersonating Adan Rivera: 1 photo row (his own, JPEG, 4,683 characters), 324 projects (unchanged). `Project access_app` on an identity without a photo (`powerbi@auxis.com`): 0 rows. The app query as Adan returns his photo.
- The live Fabric App loads a `data:image/jpeg` image with no Content Security Policy block (2026-12-09).
