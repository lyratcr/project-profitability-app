import { describe, expect, it } from "vitest";
import type { PaceRow, PaceStory, PaceValues } from "./pace";
import { paceVerdict, projectsPaceVerdict, revenueVerdict } from "./plan-end-verdict";
import type { ProjectionValues } from "./revenue-projection";

// GTA-401-02 on the published model (2026-12-08): $902,607 projected vs a $915,868 SOW; 363 h/wk vs 243 needed.
const revenue: ProjectionValues = { sow: 915868, billed: 406523, ahead: 496084, projected: 902607, vsSow: -13261, vsSowPct: -0.0145, allSow: 915868, cutoff: null, planEnd: null };
const pace: PaceValues = { budget: 19678, toDate: 8555, left: 11123, pace: 363, weeksToEnd: 46, needed: 243, runout: new Date(2027, 6, 7), weeksBefore: 15, planEnd: new Date(2027, 9, 22) };

describe("act 4 toggle answers (Ion, 2026-12-08)", () => {
    it("revenue: the model's % vs the SOW, amber short, red over, green on it; nothing for Fixed Fee", () => {
        expect(revenueVerdict(revenue)).toEqual({ text: "−1% vs SOW", tone: "warning" });
        expect(revenueVerdict({ ...revenue, vsSow: 50000, vsSowPct: 0.055 })).toEqual({ text: "+6% vs SOW", tone: "negative" });
        expect(revenueVerdict({ ...revenue, vsSow: 100, vsSowPct: 0.0001 })).toEqual({ text: "on the SOW", tone: "positive" });
        expect(revenueVerdict({ ...revenue, sow: null, projected: null, vsSow: null })).toBeNull();
    });

    it("hours, one project: the card's story in a few words", () => {
        expect(paceVerdict(pace)).toEqual({ text: "run out 15 wks early", tone: "negative" });
        expect(paceVerdict({ ...pace, weeksBefore: -4 })).toEqual({ text: "last to plan end", tone: "positive" });
        expect(paceVerdict({ ...pace, left: -20 })).toEqual({ text: "over budget", tone: "negative" });
        expect(paceVerdict({ ...pace, budget: null })).toBeNull();
    });

    it("hours, several projects: how many running budgets won't last, Fixed Fee and ended plans left out", () => {
        const row = (story: PaceStory) => ({ story }) as PaceRow;
        expect(projectsPaceVerdict(["runs-out-early", "lasts", "over-budget", "no-budget", "plan-ended"].map((s) => row(s as PaceStory)))).toEqual({ text: "2 of 3 won't last", tone: "negative" });
        expect(projectsPaceVerdict([row("lasts"), row("no-pace")])).toEqual({ text: "all last", tone: "positive" });
        expect(projectsPaceVerdict([row("no-budget")])).toBeNull();
    });
});
