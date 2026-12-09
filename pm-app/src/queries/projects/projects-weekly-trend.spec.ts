import { describe, expect, it } from "vitest";
import type { QueryTable } from "@microsoft/rayfin-connector-fabric-semanticmodel";
import { hasProjectOpsBars, hasTrendPlan, projectsTrendColumns, projectsWeeklyTrend, trendSeries } from "./projects-weekly-trend";

const glass = { light: "#ffd866", base: "#ffcb05", deep: "#fab434", plan: "#272425", billed: "#14b1e7", muted: "#5a5558", ring: "#ffffff", positive: "#729b78", negative: "#9e2b2b" };

type Layer = {
    mark: { type: string; color?: string; opacity?: number; interpolate?: string; strokeDash?: number[]; stroke?: string; fillOpacity?: number };
    transform?: { filter?: string; calculate?: string; as?: string }[];
    encoding: { y: { field: string }; xOffset?: { field: string }; tooltip?: { field: string; title: string }[] };
};
const layers = (spec: unknown) => (spec as { layer: Layer[] }).layer;
const code = (q: string) => q.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");

describe("projectsWeeklyTrend (option A, Ion, 2026-12-08)", () => {
    it("is the module's first exported function, the one the template's validate:visual runs", async () => {
        const mod = await import("./projects-weekly-trend");
        expect(Object.entries(mod).find(([, value]) => typeof value === "function")?.[0]).toBe("projectsWeeklyTrend");
    });

    it("compares like with like: Synerion split by Fixed Fee, the T&M plan as the budget, every Actual hour in Project Ops", () => {
        const q = code(projectsWeeklyTrend({ glass }).query);
        expect(q).toContain("[Synerion Hours Fixed Fee_app]");
        expect(q).toContain("[Planned Hours T&M_app]");
        expect(q).toContain('"Billed", [Billed Hours by Person_app]');
        // The Fixed Fee plan (1st of the month) no longer reaches the line or the variance.
        expect(q).not.toContain("[Planned Hours_app]");
    });

    it("keeps the variance to weeks the integration has posted, against the T&M plan", () => {
        const q = projectsWeeklyTrend({ glass }).query;
        expect(q).toContain("VAR _plan = [Planned Hours T&M_app]");
        expect(q).toMatch(/MAX \( dim_calendar\[start_of_week_sun\] \) <= _cutoff/);
    });

    it("draws Synerion and Project Ops as paired bars and the budget as a smooth dashed line", () => {
        const ls = layers(projectsWeeklyTrend({ glass }).vegaLiteSpec);
        const bars = ls.filter((l) => l.mark.type === "bar");
        expect(bars.map((l) => l.encoding.y.field)).toEqual(["Hours", "HoursOther", "Billed", "HoursOther"]);
        expect(bars.every((l) => l.encoding.xOffset?.field === "Pair")).toBe(true);
        // Fixed Fee part: a ghost of the same gold.
        expect(bars[0].mark.color).toBe("#ffcb05");
        expect(bars[0].mark.fillOpacity).toBeLessThan(0.5);
        expect(bars[2].mark.color).toBe("#14b1e7");
        // A week not posted yet: a dashed outline, no fill.
        expect(bars[3].mark.fillOpacity).toBe(0);
        expect(bars[3].mark.strokeDash).toEqual([3, 3]);
        expect(bars[3].transform?.some((t) => t.filter?.includes("datum.Posted === 0"))).toBe(true);
        const line = ls.find((l) => l.mark.type === "line");
        expect(line?.encoding.y.field).toBe("PlannedHours");
        expect(line?.mark.interpolate).toBe("monotone");
        expect(line?.mark.strokeDash).toEqual([6, 4]);
        // Points 8 px across, ringed (Ion, 2026-12-08: the 6 px ones were hard to see).
        expect((line?.mark as unknown as { point: { size: number } }).point.size).toBe(64);
    });

    it("puts Project Ops vs Backlog in the tooltip, in words when there is no number", () => {
        const spec = projectsWeeklyTrend({ glass }).vegaLiteSpec as unknown as { transform: { calculate: string; as: string }[] };
        const variance = spec.transform.find((t) => t.as === "VarianceText")?.calculate ?? "";
        expect(variance).toContain("not posted yet");
        expect(variance).toContain("no T&M budget");
        const tip = layers(spec)[0].encoding.tooltip?.map((t) => t.title);
        expect(tip).toEqual(["Week starting", "Synerion", "· of which Fixed Fee", "Project Ops", "Backlog (T&M)", "Project Ops vs Backlog"]);
    });

    it("centres the Synerion bar alone when no week has a Project Ops bar (Fixed Fee, MOS-401-10, 2026-12-08)", () => {
        const q = projectsWeeklyTrend({ glass });
        const c = projectsTrendColumns;
        // MOS-401-10 on the published model: every hour on a Fixed Fee project, nothing billed, no T&M plan.
        const fixedFee = { columns: [{ name: c.hours }, { name: c.hoursOther }, { name: c.billed }, { name: c.plannedHours }], rows: [[1107, 0, null, 0], [1255, 0, null, 0]] } as unknown as QueryTable;
        const tm = { columns: [{ name: c.hours }, { name: c.hoursOther }, { name: c.billed }, { name: c.plannedHours }], rows: [[353, 353, 353, 323], [360, 360, null, 320]] } as unknown as QueryTable;
        expect(hasProjectOpsBars(fixedFee)).toBe(false);
        expect(hasProjectOpsBars(tm)).toBe(true);

        const alone = layers(q.specFor(fixedFee));
        expect(alone.map((l) => l.encoding.y.field)).toEqual(["Hours", "HoursOther"]);
        const scale = (l: Layer) => (l.encoding.xOffset as unknown as { scale: { domain: string[]; paddingOuter?: number } }).scale;
        expect(scale(alone[0]).domain).toEqual(["Synerion"]);
        // Same bar width as in a pair: 1 / (1 + 2 × 0.58) ≈ 0.86 / 1.86.
        expect(1 / (1 + 2 * (scale(alone[0]).paddingOuter ?? 0))).toBeCloseTo(0.86 / 1.86, 2);

        const paired = layers(q.specFor(tm));
        expect(paired.filter((l) => l.mark.type === "bar")).toHaveLength(4);
        expect(scale(paired[0]).domain).toEqual(["Synerion", "Project Ops"]);
    });

    it("says which series a result draws, for the legend (Ion, 2026-12-08)", () => {
        const c = projectsTrendColumns;
        const table = (rows: (number | null)[][]) =>
            ({ columns: [c.hours, c.hoursFixedFee, c.hoursOther, c.billed, c.plannedHours].map((name) => ({ name })), rows }) as unknown as QueryTable;
        // GTA-401-02 (T&M): no Fixed Fee hours.
        expect(trendSeries(table([[353, 0, 353, 353, 323], [360, null, 360, null, 320]]))).toEqual({ fixedFee: false, projectOps: true, plan: true });
        // MOS-401-10 (Fixed Fee only): no Project Ops bar, no T&M plan.
        expect(trendSeries(table([[1107, 1107, 0, null, 0], [1255, 1255, 0, null, 0]]))).toEqual({ fixedFee: true, projectOps: false, plan: false });
    });

    it("drops the budget line when the selection has no T&M plan, and keeps a full chart's week width with fewer weeks", () => {
        const q = projectsWeeklyTrend({ glass });
        const table = (plan: (number | null)[]) => ({ columns: [{ name: projectsTrendColumns.plannedHours }], rows: plan.map((p) => [p]) }) as unknown as QueryTable;
        expect(hasTrendPlan(table([0, 0, null]))).toBe(false);
        expect(hasTrendPlan(table([0, 51, 0]))).toBe(true);
        expect(layers(q.specFor(table([0, 0, null]))).some((l) => l.mark.type === "line")).toBe(false);
        const three = layers(q.specFor(table([10, 0, 5])));
        expect(three.some((l) => l.mark.type === "line")).toBe(true);
        const outer = (ls: Layer[]) => (ls[0].encoding as unknown as { x: { scale: { paddingOuter: number } } }).x.scale.paddingOuter;
        expect(outer(three)).toBeCloseTo(0.16 + 4.5);
        expect(outer(layers(q.vegaLiteSpec))).toBeCloseTo(0.16);
        // Cached: the same result shape gets the same spec object.
        expect(q.specFor(table([10, 0, 5]))).toBe(q.specFor(table([1, 2, 3])));
    });
});
