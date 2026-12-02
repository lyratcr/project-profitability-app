import type { QueryTable } from "@microsoft/rayfin-connector-fabric-semanticmodel";
import { parseModelDate } from "@/lib/plan-end";
import { cell, numberCell } from "@/lib/query-table";
import { projectsHistoryColumns as c } from "@/queries/projects";

/**
 * Project History (Ion, 2026-12-02, build plan 6.19, open item #31): one closed project as the history query returns it.
 * Every number is a model measure; this only reads the row.
 */
export interface HistoryRow {
    /** Key and name: two projects can share a key (open items #1, #11). */
    id: string;
    key: string;
    name: string;
    customer: string | null;
    pm: string | null;
    /** Closed by PM / Inactive (dim_project[project_status_reason]). */
    reason: string | null;
    /** Planned finish in Project Ops (no closing date is kept). */
    finish: Date | null;
    planned: number | null;
    billed: number | null;
    leftToBill: number | null;
    progress: number | null;
    hours: number | null;
    lastHours: Date | null;
    lastBilled: Date | null;
}

const text = (v: unknown) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null);

export function readHistoryRows(table: QueryTable): HistoryRow[] {
    return table.rows.map((_, i) => {
        const key = String(cell(table, c.projectKey, i) ?? "");
        const name = text(cell(table, c.projectName, i)) ?? key;
        return {
            id: `${key}|${name}`,
            key,
            name,
            customer: text(cell(table, c.customer, i)),
            pm: text(cell(table, c.pm, i)),
            reason: text(cell(table, c.statusReason, i)),
            finish: parseModelDate(cell(table, c.finishDate, i)),
            planned: numberCell(table, c.planned, i),
            billed: numberCell(table, c.billed, i),
            leftToBill: numberCell(table, c.leftToBill, i),
            progress: numberCell(table, c.progress, i),
            hours: numberCell(table, c.hours, i),
            lastHours: parseModelDate(cell(table, c.lastHours, i)),
            lastBilled: parseModelDate(cell(table, c.lastBilled, i)),
        };
    });
}

/**
 * The day a closed project's page reads as of: its last day with hours, else its last day with Actual revenue, never
 * after today (Accounting dates some Actual lines in the future, log 2026-11-24); today when it has neither.
 */
export function closedAsOf(row: Pick<HistoryRow, "lastHours" | "lastBilled"> | undefined, today: Date): Date {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const last = row?.lastHours ?? row?.lastBilled ?? null;
    return last === null || last > day ? day : last;
}
