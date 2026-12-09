import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { monthPeriod, type FilterOptions, type FilterState } from "@/lib/filters";
import { PAGES } from "@/lib/routes";
import { defaultWeek } from "@/lib/weeks";
import { ProjectsPage, TrendLegend } from "./projects-page.component";

const hook = vi.hoisted(() => ({ calls: [] as string[] }));

// Week columns as returned by projects-week.dax on the published model (UIP-101-01, a T&M project, 2026-10-25 – 10-31).
// Every other query stays loading.
const weekColumns = ["[Hours]", "[PlannedHours]", "[HoursVsPlan]", "[HoursVsPlanPct]", "[PlannedRevenue]", "[People]", "[NotYetBilled]"].map((name) => ({ name, dataType: "Double" }));
const weekRow = [388, 419.64, -31.64, 0.9246, 17231.24, 9, 32];

vi.mock("@/hooks/use-semantic-model-query", () => ({
    useSemanticModelQuery: ({ query }: { query: string }) => {
        hook.calls.push(query);
        if (query.includes('"NotYetBilled"')) {
            return { data: { status: "success", table: { columns: weekColumns, rows: [weekRow] } }, isLoading: false, error: undefined, refetch: async () => {} };
        }
        return { data: undefined, isLoading: query !== "", error: undefined, refetch: async () => {} };
    },
}));

vi.mock("./trend-chart.component", () => ({ TrendChart: () => <div data-testid="trend" /> }));
vi.mock("./report-table.component", () => ({ ReportTable: () => <div data-testid="table" /> }));

const page = PAGES.find((p) => p.id === "projects")!;
const options: FilterOptions = { org: [], countries: [], customers: [], projects: [{ key: "UIP-101-01", name: "UIP-101-01_Managed Team RPA", pm: null, status: "Active" as const }], pms: [] };

function state(now: Date, project?: string): FilterState {
    return { period: monthPeriod(2026, 10), week: defaultWeek(now), org: {}, project };
}

describe("ProjectsPage", () => {
    it("runs no query until the project list has loaded", () => {
        hook.calls = [];
        const now = new Date(2026, 10, 4, 10); // Wednesday
        render(<ProjectsPage page={page} filters={state(now)} options={null} params={new URLSearchParams()} now={now} />);
        expect(hook.calls.every((q) => q === "")).toBe(true);
    });

    it("with no project picked, covers every project of the tab: its list as the project filter, the project matrix and projects by pace (Ion, 2026-11-16; #31)", () => {
        hook.calls = [];
        const now = new Date(2026, 10, 4, 10);
        render(<ProjectsPage page={page} filters={state(now)} options={options} params={new URLSearchParams()} now={now} />);
        const run = hook.calls.filter((q) => q !== "");
        expect(run.length).toBeGreaterThan(0);
        // Project Health sends its active projects, so a closed project never reaches its queries (useGlobalFilters drops them from the options).
        expect(run.some((q) => q.includes('TREATAS ( { "UIP-101-01" }, fact_profitability_metrics[project_key] )'))).toBe(true);
        // Line-ending agnostic: on Windows the checkout turns the .dax files into CRLF.
        expect(run.some((q) => /SUMMARIZECOLUMNS \(\s*dim_project\[project_key\],\s*dim_project\[project_name\],\s*ROLLUPADDISSUBTOTAL/.test(q))).toBe(true);
        expect(run.some((q) => q.includes("dim_project[project_manager_name],"))).toBe(true);
        expect(run.some((q) => q.includes("dim_employee[employee_full_name]"))).toBe(false);
        expect(screen.getByText("Project Ops vs budget (Backlog) by project")).toBeTruthy();
        expect(screen.getByText("How is the project right now?")).toBeTruthy();
    });

    it("shows one matrix card with a toggle: Backlog first, the Synerion queries only once picked, and kept after (Ion, 2026-12-08)", () => {
        hook.calls = [];
        const now = new Date(2026, 10, 4, 10);
        render(<ProjectsPage page={page} filters={state(now, "UIP-101-01")} options={options} params={new URLSearchParams()} now={now} />);
        const reconcile = () => hook.calls.filter((q) => q.includes("[Billed vs Synerion Hours_app]"));
        expect(screen.getByText("Project Ops vs budget (Backlog) by person")).toBeTruthy();
        expect(screen.queryByText("Project Ops vs Synerion hours by person")).toBeNull();
        expect(reconcile()).toEqual([]);

        const toggle = screen.getByRole("group", { name: "Compare Project Ops hours with" });
        fireEvent.click(within(toggle).getByRole("button", { name: "vs Synerion" }));
        expect(screen.getAllByText("Project Ops vs Synerion hours by person").length).toBeGreaterThan(0);
        expect(screen.queryByText("Project Ops vs budget (Backlog) by person")).toBeNull();
        expect(within(toggle).getByRole("button", { name: "vs Synerion" }).getAttribute("aria-pressed")).toBe("true");
        expect(reconcile().length).toBeGreaterThan(0);

        // Back to Backlog: the Synerion queries stay loaded, so switching again is instant.
        hook.calls = [];
        fireEvent.click(within(toggle).getByRole("button", { name: "vs Backlog" }));
        expect(screen.getByText("Project Ops vs budget (Backlog) by person")).toBeTruthy();
        expect(reconcile().length).toBeGreaterThan(0);
    });

    it("shows act 4 as one card with a Revenue | Hours toggle, revenue first (Ion, 2026-12-08)", () => {
        const now = new Date(2026, 10, 4, 10);
        render(<ProjectsPage page={page} filters={state(now, "UIP-101-01")} options={options} params={new URLSearchParams()} now={now} />);
        const toggle = screen.getByRole("group", { name: "Show revenue or hours to plan end" });
        expect(screen.getAllByText("Revenue to plan end").length).toBeGreaterThan(0);
        expect(screen.queryByText("Pace to plan end")).toBeNull();
        fireEvent.click(within(toggle).getByRole("button", { name: /^Hours/ }));
        expect(screen.getAllByText("Pace to plan end").length).toBeGreaterThan(0);
        expect(screen.queryByText("Revenue to plan end")).toBeNull();
        expect(within(screen.getByRole("group", { name: "Show revenue or hours to plan end" })).getByRole("button", { name: /^Hours/ }).getAttribute("aria-pressed")).toBe("true");
    });

    it("narrows to the PM's projects when a PM is picked", () => {
        hook.calls = [];
        const now = new Date(2026, 10, 4, 10);
        const withPm = { ...options, projects: [{ key: "UIP-101-01", name: "UIP", pm: "Ana", status: "Active" as const }, { key: "ALK-401-01", name: "ALK", pm: "Bessy", status: "Active" as const }], pms: ["Ana", "Bessy"] };
        render(<ProjectsPage page={page} filters={{ ...state(now), pm: "Bessy" }} options={withPm} params={new URLSearchParams()} now={now} />);
        const run = hook.calls.filter((q) => q !== "");
        expect(run.every((q) => !q.includes('"UIP-101-01"'))).toBe(true);
        expect(run.some((q) => q.includes('TREATAS ( { "ALK-401-01" }, fact_profitability_metrics[project_key] )'))).toBe(true);
    });

    it("shows the Monday review banner on Monday and until the Tuesday integration, not later", () => {
        const monday = new Date(2026, 10, 2, 9);
        const { unmount } = render(<ProjectsPage page={page} filters={state(monday, "UIP-101-01")} options={options} params={new URLSearchParams()} now={monday} />);
        const banner = screen.getByRole("status");
        expect(banner.textContent).toMatch(/Review last week's hours \(Sun, Oct 25 – Sat, Oct 31\)/);
        expect(within(banner).getByRole("link").getAttribute("href")).toContain("#/projects");
        unmount();

        const tuesdayLate = new Date(2026, 10, 3, 9);
        render(<ProjectsPage page={page} filters={state(tuesdayLate, "UIP-101-01")} options={options} params={new URLSearchParams()} now={tuesdayLate} />);
        expect(screen.queryByText(/Review last week's hours/)).toBeNull();
    });

    it("lays out last week and this week from the model, with the delta signed (true minus)", () => {
        const now = new Date(2026, 10, 6, 18);
        render(<ProjectsPage page={page} filters={state(now, "UIP-101-01")} options={options} params={new URLSearchParams()} now={now} />);
        const table = screen.getByRole("table", { name: "Last week and this week vs plan" });
        const row = (label: string) => within(table).getByRole("row", { name: new RegExp(`^${label}`) });
        expect(within(row("Synerion hours")).getAllByRole("cell").map((c) => c.textContent)).toEqual(["388", "388"]);
        expect(within(row("Planned hours")).getAllByRole("cell")[0].textContent).toBe("420");
        expect(within(row("Hours vs plan")).getAllByRole("cell")[0].textContent).toBe("−32");
        expect(within(row("Hours / plan")).getAllByRole("cell")[0].textContent).toBe("92%");
        expect(within(row("People who logged time")).getAllByRole("cell")[0].textContent).toBe("9");
        expect(within(table).getByText("Oct 25 – Oct 31, 2026")).toBeTruthy();
        expect(within(table).getByText("Sun, Nov 1 – Fri, Nov 6, to date")).toBeTruthy();
    });

    it("reads a closed project as its final result: as of its last activity, no Monday banner, no week table, no act 4 (6.19)", () => {
        hook.calls = [];
        const monday = new Date(2026, 10, 2, 9);
        render(
            <ProjectsPage
                page={PAGES.find((p) => p.id === "history")!}
                filters={state(monday, "UIP-101-01")}
                options={{ ...options, projects: [{ ...options.projects[0], status: "Closed" as const }] }}
                params={new URLSearchParams()}
                now={monday}
                closed={{ asOf: new Date(2025, 0, 17), banner: <p>Closed banner</p>, summary: <p>Whole project summary</p> }}
            />,
        );
        expect(screen.getByText("Closed banner")).toBeTruthy();
        expect(screen.getByText("Whole project summary")).toBeTruthy();
        expect(screen.queryByText(/Review last week's hours/)).toBeNull();
        expect(screen.queryByRole("table", { name: "Last week and this week vs plan" })).toBeNull();
        expect(screen.queryByText("What comes next")).toBeNull();
        expect(screen.getByText("How it ended")).toBeTruthy();
        const run = hook.calls.filter((q) => q !== "");
        // No week-vs-plan and no pace queries; the windows end at the last activity (January 2025), not today.
        expect(run.some((q) => q.includes('"NotYetBilled"'))).toBe(false);
        expect(run.some((q) => q.includes("DATE ( 2025, 1,"))).toBe(true);
        expect(run.some((q) => q.includes("DATE ( 2026, 11,"))).toBe(false);
    });

    it("lists in the weekly legend only the series the chart draws (Ion, 2026-12-08)", () => {
        const keys = () => within(screen.getByRole("list", { name: "Legend" })).getAllByRole("listitem").map((li) => li.textContent);
        const { rerender } = render(<TrendLegend />);
        expect(keys()).toEqual(["Synerion", "Fixed Fee projects", "Project Ops", "Backlog (T&M)"]);
        // The Backlog key carries the line's point, as on the chart (Ion, 2026-12-08).
        expect(screen.getByTestId("legend-backlog-point")).toBeTruthy();
        rerender(<TrendLegend series={{ fixedFee: false, projectOps: true, plan: true }} />);
        expect(keys()).toEqual(["Synerion", "Project Ops", "Backlog (T&M)"]);
        rerender(<TrendLegend series={{ fixedFee: true, projectOps: false, plan: false }} />);
        expect(keys()).toEqual(["Synerion", "Fixed Fee projects"]);
    });
});
