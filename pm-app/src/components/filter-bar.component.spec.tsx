import { describe, expect, it, vi } from "vitest";
import { thisWeek } from "@/lib/weeks";
import { fireEvent, render, screen } from "@testing-library/react";
import { monthPeriod, type FilterOptions, type FilterState } from "@/lib/filters";
import { testPage } from "@/test/page-fixtures";
import { FilterBar } from "./filter-bar.component";

const today = new Date(2026, 10, 4);
const options: FilterOptions = {
    org: [
        ["BPO", "BOS", "POD0"],
        ["BPO", "BOS", "POD1"],
        ["BPO", "FAO", "MGMT"],
        ["DTF", "IAI", "CORE"],
    ],
    countries: ["Colombia", "Costa Rica", "United States"],
    customers: ["Access Corporation  "],
    projects: [{ key: "PAR-401-01", name: "PAR-401-01 Project", pm: null, status: "Active" }],
    pms: [],
};
const page = testPage;
const state: FilterState = { period: monthPeriod(2026, 10), week: thisWeek(today), org: {} };

function renderBar(pageId: string, overrides: Partial<Parameters<typeof FilterBar>[0]> = {}) {
    const onChange = vi.fn();
    render(
        <FilterBar
            page={page(pageId)}
            state={state}
            options={options}
            optionsLoading={false}
            optionsError={undefined}
            onChange={onChange}
            today={today}
            {...overrides}
        />,
    );
    return onChange;
}

describe("FilterBar", () => {
    it("shows period, country, customer and project on Effort", () => {
        renderBar("effort");
        // Period kind is an Auxis chip group: the selected chip is pressed.
        expect(screen.getByRole("button", { name: "Month", pressed: true })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Quarter", pressed: false })).toBeInTheDocument();
        expect(screen.getByLabelText("Month")).toHaveValue("m:2026-10");
        expect(screen.getByLabelText("Employee country")).toBeInTheDocument();
        expect(screen.getByLabelText("Customer")).toBeInTheDocument();
        expect(screen.getByLabelText("Project")).toBeInTheDocument();
    });

    it("offers a single month and no country on Yield", () => {
        renderBar("yield");
        expect(screen.queryByLabelText("Period")).toBeNull();
        expect(screen.getByLabelText("Month")).toBeInTheDocument();
        expect(screen.queryByLabelText("Employee country")).toBeNull();
    });

    it("offers L1 > L2 > L3 on every page but Projects", () => {
        for (const id of ["effort", "headcount", "fte", "flows", "yield"]) {
            const { unmount } = render(
                <FilterBar page={page(id)} state={state} options={options} optionsLoading={false} optionsError={undefined} onChange={() => {}} today={today} />,
            );
            expect(screen.getByLabelText("L1")).toBeInTheDocument();
            unmount();
        }
        render(<FilterBar page={page("projects")} state={state} options={options} optionsLoading={false} optionsError={undefined} onChange={() => {}} today={today} />);
        expect(screen.queryByLabelText("L1")).toBeNull();
    });

    it("cascades the organization levels and resets lower levels", () => {
        const onChange = renderBar("headcount");
        expect(screen.getByLabelText("L2")).toBeDisabled();
        fireEvent.change(screen.getByLabelText("L1"), { target: { value: "BPO" } });
        expect(onChange).toHaveBeenLastCalledWith({ ...state, org: { l1: "BPO" } });
    });

    it("lists only the L2 and L3 values under the selected parents", () => {
        renderBar("headcount", { state: { ...state, org: { l1: "BPO", l2: "BOS" } } });
        const l2 = screen.getByLabelText("L2") as HTMLSelectElement;
        expect([...l2.options].map((o) => o.value)).toEqual(["", "BOS", "FAO"]);
        const l3 = screen.getByLabelText("L3") as HTMLSelectElement;
        expect([...l3.options].map((o) => o.value)).toEqual(["", "POD0", "POD1"]);
    });

    it("reports a country change and 'All' as undefined", () => {
        const onChange = renderBar("effort");
        fireEvent.change(screen.getByLabelText("Employee country"), { target: { value: "Costa Rica" } });
        expect(onChange).toHaveBeenLastCalledWith({ ...state, country: "Costa Rica" });
        fireEvent.change(screen.getByLabelText("Employee country"), { target: { value: "" } });
        expect(onChange).toHaveBeenLastCalledWith({ ...state, country: undefined });
    });

    it("switches the period kind to the latest complete quarter", () => {
        const onChange = renderBar("effort");
        fireEvent.click(screen.getByRole("button", { name: "Quarter" }));
        expect(onChange.mock.calls.at(-1)![0].period.token).toBe("q:2026-Q3");
    });

    it("disables lists while options load and reports option errors", () => {
        renderBar("effort", { options: null, optionsLoading: true });
        expect(screen.getByLabelText("Customer")).toBeDisabled();
        expect(screen.getByText("Loading filter values…")).toBeInTheDocument();
    });

    it("shows an error when the option lists fail", () => {
        renderBar("effort", { options: null, optionsError: "Forbidden" });
        expect(screen.getByRole("alert")).toHaveTextContent("Filter values unavailable");
    });

    it("resets the project when the customer changes", () => {
        const onChange = renderBar("effort", { state: { ...state, project: "PAR-401-01" } });
        fireEvent.change(screen.getByLabelText("Customer"), { target: { value: "Access Corporation  " } });
        expect(onChange).toHaveBeenLastCalledWith({ ...state, customer: "Access Corporation  ", project: undefined });
    });

    it("disables a list while it reloads for a new org or customer", () => {
        renderBar("effort", { customersLoading: false, projectsLoading: true });
        expect(screen.getByLabelText("Customer")).not.toBeDisabled();
        expect(screen.getByLabelText("Project")).toBeDisabled();
    });

    it("shows a week selector on Projects and no period", () => {
        const onChange = renderBar("projects");
        expect(screen.queryByLabelText("Period")).toBeNull();
        const week = screen.getByLabelText("Week") as HTMLSelectElement;
        expect(week.value).toBe("w:2026-11-01");
        expect(week.options[0].text).toBe("This week (Nov 1 – Nov 4, to date)");
        expect(week.options[1].text).toBe("Last week (Oct 25 – Oct 31, 2026)");
        fireEvent.change(week, { target: { value: "w:2026-10-25" } });
        expect(onChange.mock.calls.at(-1)![0].week.token).toBe("w:2026-10-25");
    });
});

