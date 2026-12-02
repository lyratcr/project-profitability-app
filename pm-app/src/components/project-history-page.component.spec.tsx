import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { monthPeriod, type FilterOptions, type FilterState } from "@/lib/filters";
import { PAGES } from "@/lib/routes";
import { defaultWeek } from "@/lib/weeks";
import { projectsHistoryColumns as h, projectsKpiColumns as k } from "@/queries/projects";
import { ProjectHistoryPage } from "./project-history-page.component";

const hook = vi.hoisted(() => ({ calls: [] as string[] }));

// Rows shaped as projects-history.dax returns them (PEP-402-06 checked on the published model, 2026-12-02).
const historyColumns = Object.values(h).map((name) => ({ name }));
const historyRows = [
    ["GT-Securit", "GT-Security Contracts Integration", "Auxis", "PM B", "Inactive", null, null, null, null, null, 1082.83, "2026-12-01T00:00:00", null],
    ["PEP-402-06", "PEP-402-06_LAB SOLA", "Pepsico", "PM A", "Closed by PM", "2026-01-01T00:00:00", null, 0, null, 0, 640, "2025-01-17T00:00:00", "2025-01-17T00:00:00"],
];
const kpiColumns = Object.values(k).map((name) => ({ name }));

vi.mock("@/hooks/use-semantic-model-query", () => ({
    useSemanticModelQuery: ({ query }: { query: string }) => {
        hook.calls.push(query);
        const ok = (columns: unknown[], rows: unknown[][]) => ({ data: { status: "success", table: { columns, rows } }, isLoading: false, error: undefined, refetch: async () => {} });
        if (query.includes('"LastHours"')) return ok(historyColumns, historyRows);
        if (query.includes('"LeftToBillPct"')) return ok(kpiColumns, [[180000, 192400, -12400, 1.07, -0.07, "2026-01-01T00:00:00"]]);
        return { data: undefined, isLoading: query !== "", error: undefined, refetch: async () => {} };
    },
}));
vi.mock("./trend-chart.component", () => ({ TrendChart: () => <div data-testid="trend" /> }));
vi.mock("./report-table.component", () => ({ ReportTable: () => <div data-testid="table" /> }));

const page = PAGES.find((p) => p.id === "history")!;
const options: FilterOptions = {
    org: [],
    countries: [],
    customers: [],
    projects: [
        { key: "PEP-402-06", name: "PEP-402-06_LAB SOLA", pm: "PM A", status: "Closed" },
        { key: "GT-Securit", name: "GT-Security Contracts Integration", pm: "PM B", status: "Closed" },
    ],
    pms: ["PM A", "PM B"],
};
const now = new Date(2026, 11, 2, 10);
const state = (project?: string): FilterState => ({ period: monthPeriod(2026, 11), week: defaultWeek(now), org: {}, project });

describe("ProjectHistoryPage (6.19)", () => {
    it("lists the closed projects of the tab only, with the model's totals", () => {
        hook.calls = [];
        render(<ProjectHistoryPage page={page} filters={state()} options={options} params={new URLSearchParams()} onFiltersChange={() => {}} now={now} />);
        const run = hook.calls.filter((q) => q !== "");
        expect(run.every((q) => q.includes('TREATAS ( { "PEP-402-06", "GT-Securit" }, fact_profitability_metrics[project_key] )'))).toBe(true);
        expect(screen.getByText("Closed projects", { selector: ".ax-kpi-label" })).toBeTruthy();
        const table = screen.getByRole("table", { name: "Closed projects" });
        const rows = within(table).getAllByRole("row").slice(1);
        expect(rows.map((r) => within(r).getByRole("button").textContent)).toEqual(["GT-Security Contracts Integration", "PEP-402-06_LAB SOLA"]);
        expect(within(rows[1]).getByText("Closed by PM")).toBeTruthy();
        // Last hours and last billed: both Jan 17, 2025 for PEP-402-06.
        expect(within(rows[1]).getAllByText("Jan 17, 2025", { selector: "td" })).toHaveLength(2);
        // No SOW left: no green 0%, a dash.
        expect(within(rows[1]).getAllByRole("cell").at(-1)!.textContent).toBe("—");
    });

    it("opens a project from the list", () => {
        const onChange = vi.fn();
        render(<ProjectHistoryPage page={page} filters={state()} options={options} params={new URLSearchParams()} onFiltersChange={onChange} now={now} />);
        fireEvent.click(screen.getByRole("button", { name: "PEP-402-06_LAB SOLA" }));
        expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ project: "PEP-402-06" }));
    });

    it("shows one closed project as of its last activity, with how it ended", () => {
        hook.calls = [];
        render(<ProjectHistoryPage page={page} filters={state("PEP-402-06")} options={options} params={new URLSearchParams()} onFiltersChange={() => {}} now={now} />);
        expect(screen.getByRole("status").textContent).toMatch(/Closed in Project Operations · last hours Jan 17, 2025/);
        expect(screen.getByText("How it ended")).toBeTruthy();
        expect(screen.getByText("640 h")).toBeTruthy();
        expect(screen.queryByText("What comes next")).toBeNull();
    });

    it("says so when no closed project matches the filters", () => {
        render(<ProjectHistoryPage page={page} filters={{ ...state(), pm: "PM C" }} options={{ ...options, pms: [...options.pms, "PM C"] }} params={new URLSearchParams()} onFiltersChange={() => {}} now={now} />);
        expect(screen.getByText(/No closed projects match these filters/)).toBeTruthy();
    });
});
