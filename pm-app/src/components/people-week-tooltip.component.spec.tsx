import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CellTooltip } from "./people-week-tooltip.component";

const anchor = { left: 100, right: 160, top: 100, bottom: 140, width: 60, height: 40, x: 100, y: 100, toJSON: () => ({}) } as DOMRect;
// Alejandro Nino on APA-401-04, week of Oct 11, 2026, on the published model: 40 h billed in Project Ops, 48 h in Synerion.
const breakdown = { categories: [{ label: "Regular Time", hours: 40 }, { label: "Overtime", hours: 8 }], tasks: [{ label: "Accountant", hours: 48 }], days: {} };

describe("CellTooltip", () => {
    it("on an integrated week shows the Project Ops hours, the Synerion hours and the adjustment, then the Synerion detail", () => {
        render(
            <CellTooltip
                id="t"
                anchor={anchor}
                name="Alejandro Nino"
                period="Week Oct 11 – Oct 17, 2026 · APA-401-04"
                weekStart={new Date(2026, 9, 11)}
                value={{ hours: 40, planned: null, diff: 40, variance: 1, synerion: 48, billedVsSynerion: -8, fromProjectOps: true }}
                breakdown={breakdown}
                state="ready"
            />,
        );
        const tip = screen.getByRole("tooltip");
        expect(tip.textContent).toContain("Billed in Project Ops");
        expect(tip.textContent).toContain("Logged in Synerion48 h");
        expect(tip.textContent).toContain("Adjusted in Project Ops−8 h");
        expect(tip.textContent).toContain("Synerion detail · by pay category");
    });

    it("on a week not yet in Project Ops says the hours are Synerion's", () => {
        render(
            <CellTooltip
                id="t"
                anchor={anchor}
                name="Alejandro Nino"
                period="Week Nov 8 – Nov 14, 2026 · APA-401-04"
                weekStart={new Date(2026, 10, 8)}
                value={{ hours: 40, planned: null, diff: 40, variance: 1, synerion: 40, billedVsSynerion: 0, fromProjectOps: false }}
                breakdown={breakdown}
                state="ready"
            />,
        );
        const tip = screen.getByRole("tooltip");
        expect(tip.textContent).toContain("Logged in Synerion");
        expect(tip.textContent).not.toContain("Billed in Project Ops");
        expect(tip.textContent).toContain("By pay category");
    });

    it("lists only the pay categories with hours", () => {
        render(<CellTooltip id="t" anchor={anchor} name="A" period="Week" weekStart={null} value={{ hours: 24, planned: 40, diff: -16, variance: -0.4 }} breakdown={{ categories: [{ label: "Regular Time", hours: 24 }], tasks: [], days: {} }} state="ready" />);
        const section = screen.getByRole("region", { name: "By pay category" });
        expect(section.textContent).toContain("Regular Time");
        expect(section.textContent).not.toContain("Overtime");
        expect(section.textContent).not.toContain("Holiday");
    });

    it("shows each day's hours, Backlog and difference on a budget week (Ion, 2026-12-08)", () => {
        // Camilo Marquez (C1078) on GTA-401-02, week of Oct 11, 2026, on the published model: 24 h of a 40 h budget,
        // Monday and Tuesday planned with no hours.
        const plan = 7.938;
        const dayBudget = {
            "2026-10-12": { hours: null, planned: plan, diff: -plan },
            "2026-10-13": { hours: null, planned: plan, diff: -plan },
            "2026-10-14": { hours: 8, planned: plan, diff: 0.062 },
            "2026-10-15": { hours: 8, planned: plan, diff: 0.062 },
            "2026-10-16": { hours: 8, planned: plan, diff: 0.062 },
        };
        const props = { id: "t", anchor, name: "Camilo Marquez", period: "Week Oct 11 – Oct 17, 2026 · GTA-401-02", weekStart: new Date(2026, 9, 11), value: { hours: 24, planned: 40, diff: -16, variance: -0.4, synerion: 24, billedVsSynerion: 0, fromProjectOps: true }, breakdown: { categories: [{ label: "Regular Time", hours: 24 }], tasks: [], days: {} }, state: "ready" as const };
        const { rerender } = render(<CellTooltip {...props} dayBudget={dayBudget} dayBudgetState="ready" />);
        const grid = screen.getByRole("region", { name: "By day vs Backlog" });
        expect(grid.textContent).toContain("HoursBacklogDiff");
        expect(grid.textContent).toContain("Mo—8−8");
        expect(grid.textContent).toContain("We880");
        expect(grid.textContent).toContain("Sa———");
        expect(screen.getByRole("tooltip").style.width).toBe("344px");

        // The reconciliation matrix has no plan: the day strip as before.
        rerender(<CellTooltip {...props} showBudget={false} dayBudget={dayBudget} dayBudgetState="ready" />);
        expect(screen.queryByRole("region", { name: "By day vs Backlog" })).toBeNull();
        expect(screen.getByRole("region", { name: "By day" })).toBeTruthy();

        // While the days load, the strip and a loading line.
        rerender(<CellTooltip {...props} dayBudgetState="loading" />);
        expect(screen.getByRole("region", { name: "By day" }).textContent).toContain("Loading the Backlog by day");
    });
});
