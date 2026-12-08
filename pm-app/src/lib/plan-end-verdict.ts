import { formatValue } from "@microsoft/fabric-visuals-core";
import { PROJECTS_FORMATS } from "@/queries/projects/projects-queries";
import { signedChange } from "./change";
import { paceStory, type PaceRow, type PaceValues } from "./pace";
import { projectionStory, type ProjectionValues } from "./revenue-projection";

/**
 * The answer of each act 4 view, shown on its button of the Revenue | Hours toggle (Ion, 2026-12-08), so the view
 * not on screen still raises its flag. Only reads the stories the cards already tell (the signs of the model's
 * measures) and the model's own values; nothing is computed here. Null = nothing to say (Fixed Fee, no data yet).
 */
export interface PlanEndVerdict {
    text: string;
    tone: "negative" | "positive" | "warning" | "info";
}

const weeks = (v: number | null) => (v === null ? "—" : String(formatValue(Math.abs(v), "#,0")));

/** Revenue to plan end: the projected revenue at plan end vs the SOW, as the card's tile says it. */
export function revenueVerdict(v: ProjectionValues): PlanEndVerdict | null {
    const story = projectionStory(v);
    if (story === "fixed-fee") return null;
    if (story === "on") return { text: "on the SOW", tone: "positive" };
    const tone = story === "over" ? "negative" : "warning";
    if (v.vsSowPct === null) return { text: story === "over" ? "over the SOW" : "short of the SOW", tone };
    return { text: `${signedChange(v.vsSowPct, PROJECTS_FORMATS.percent)} vs SOW`, tone };
}

/** Pace to plan end, one project: does the hours budget last at the current pace? */
export function paceVerdict(v: PaceValues): PlanEndVerdict | null {
    switch (paceStory(v)) {
        case "runs-out-early": {
            const early = weeks(v.weeksBefore);
            return { text: early === "0" ? "run out at plan end" : `run out ${early} wks early`, tone: "negative" };
        }
        case "over-budget":
            return { text: "over budget", tone: "negative" };
        case "lasts":
            return { text: "last to plan end", tone: "positive" };
        case "no-pace":
            return { text: "no hours lately", tone: "info" };
        case "plan-ended":
            return { text: "plan ended", tone: "warning" };
        default:
            return null;
    }
}

/**
 * Pace to plan end, several projects: how many of the projects with an hours budget still running won't last (the
 * ones Projects by pace marks "Runs out early" or "Over budget").
 */
export function projectsPaceVerdict(rows: readonly PaceRow[]): PlanEndVerdict | null {
    const running = rows.filter((r) => r.story !== "no-budget" && r.story !== "plan-ended");
    if (running.length === 0) return null;
    const atRisk = running.filter((r) => r.story === "runs-out-early" || r.story === "over-budget").length;
    return atRisk === 0 ? { text: "all last", tone: "positive" } : { text: `${atRisk} of ${running.length} won't last`, tone: "negative" };
}
