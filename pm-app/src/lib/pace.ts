import type { QueryTable } from "@microsoft/rayfin-connector-fabric-semanticmodel";
import { projectsPaceByProjectColumns, projectsPaceColumns } from "@/queries/projects/projects-queries";
import { parseModelDate } from "./plan-end";
import { cell, numberCell } from "./query-table";
import { lastWeek } from "./weeks";

/**
 * The last `count` complete Sunday–Saturday weeks before the current one, from the viewer's local date: the
 * date range behind the pace measures (docs/08_app_measures.md § 19). Its last day (last Saturday) is "to date".
 */
export function completeWeeksWindow(today: Date, count: number): { start: Date; end: Date } {
    const end = lastWeek(today).weekEnd;
    return { start: new Date(end.getFullYear(), end.getMonth(), end.getDate() - 7 * count + 1), end };
}

/** The pace measures of one project, as the model returns them (null = blank). */
export interface PaceValues {
    budget: number | null;
    toDate: number | null;
    left: number | null;
    pace: number | null;
    weeksToEnd: number | null;
    needed: number | null;
    runout: Date | null;
    weeksBefore: number | null;
    planEnd: Date | null;
}

/**
 * Which story the Pace to plan end card tells. Only reads the model's values and their signs; every number it
 * shows is a model measure.
 * - `no-budget`: no hours budget (Fixed Fee plan, or no plan hours; open items #26, #27).
 * - `plan-ended`: the plan end is behind "to date".
 * - `over-budget`: the hours to date already passed the budget, before the plan end.
 * - `no-pace`: budget left but no hours in the pace weeks, so no runout date.
 * - `runs-out-early`: at the current pace the budget runs out before the plan end.
 * - `lasts`: at the current pace the budget lasts until the plan end (or later).
 */
export type PaceStory = "no-budget" | "plan-ended" | "over-budget" | "no-pace" | "runs-out-early" | "lasts";

export function paceStory(v: PaceValues): PaceStory {
    if (v.budget === null) return "no-budget";
    if (v.weeksToEnd !== null && v.weeksToEnd <= 0) return "plan-ended";
    if (v.left !== null && v.left <= 0) return "over-budget";
    if (v.runout === null || v.weeksBefore === null) return "no-pace";
    return v.weeksBefore > 0 ? "runs-out-early" : "lasts";
}

/** Status of each story: the dot tone and a word, never colour alone (Projects by pace, the act 4 toggle). */
export const PACE_STATUS: Record<PaceStory, { tone: "negative" | "positive" | "warning" | "info" | "none"; label: string }> = {
    "runs-out-early": { tone: "negative", label: "Runs out early" },
    "over-budget": { tone: "negative", label: "Over budget" },
    lasts: { tone: "positive", label: "Lasts to plan end" },
    "no-pace": { tone: "info", label: "No hours lately" },
    "plan-ended": { tone: "warning", label: "Plan ended" },
    "no-budget": { tone: "none", label: "Fixed Fee, no hours budget" },
};

/** The pace measures of one project (projects-pace.dax). */
export function readPace(table: QueryTable): PaceValues {
    const c = projectsPaceColumns;
    return {
        budget: numberCell(table, c.budget),
        toDate: numberCell(table, c.toDate),
        left: numberCell(table, c.left),
        pace: numberCell(table, c.pace),
        weeksToEnd: numberCell(table, c.weeksToEnd),
        needed: numberCell(table, c.needed),
        runout: parseModelDate(cell(table, c.runout)),
        weeksBefore: numberCell(table, c.weeksBefore),
        planEnd: parseModelDate(cell(table, c.planEnd)),
    };
}

export interface PaceRow {
    key: string;
    name: string;
    pm: string | null;
    values: PaceValues;
    story: PaceStory;
}

/** One row per project in scope (projects-pace-by-project.dax), in the model query's order. */
export function readPaceRows(table: QueryTable): PaceRow[] {
    const c = projectsPaceByProjectColumns;
    return table.rows.map((_, i) => {
        const values: PaceValues = {
            budget: numberCell(table, c.budget, i),
            toDate: numberCell(table, c.toDate, i),
            left: numberCell(table, c.left, i),
            pace: numberCell(table, c.pace, i),
            weeksToEnd: numberCell(table, c.weeksToEnd, i),
            needed: numberCell(table, c.needed, i),
            runout: parseModelDate(cell(table, c.runout, i)),
            weeksBefore: numberCell(table, c.weeksBefore, i),
            planEnd: parseModelDate(cell(table, c.planEnd, i)),
        };
        const key = String(cell(table, c.projectKey, i) ?? "");
        const pm = cell(table, c.pm, i);
        return { key, name: String(cell(table, c.projectName, i) ?? key), pm: typeof pm === "string" && pm.trim() !== "" ? pm.trim() : null, values, story: paceStory(values) };
    });
}
