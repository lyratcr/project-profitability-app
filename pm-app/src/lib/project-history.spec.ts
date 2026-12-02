import { describe, expect, it } from "vitest";
import type { QueryTable } from "@microsoft/rayfin-connector-fabric-semanticmodel";
import { projectsHistoryColumns as c } from "@/queries/projects";
import { closedAsOf, readHistoryRows } from "./project-history";

const table = (rows: unknown[][]): QueryTable =>
    ({ columns: Object.values(c).map((name) => ({ name })), rows }) as unknown as QueryTable;

describe("project history rows (6.19)", () => {
    it("reads the model's values as they come, blanks as null", () => {
        const [row] = readHistoryRows(
            table([["PEP-402-06", "PEP-402-06_LAB SOLA", "Pepsico", "A PM", "Closed by PM", "2026-01-01T00:00:00", null, 0, null, 0, 640, "2025-01-17T00:00:00", "2025-01-17T00:00:00"]]),
        );
        expect(row).toMatchObject({ key: "PEP-402-06", name: "PEP-402-06_LAB SOLA", reason: "Closed by PM", planned: null, billed: 0, hours: 640 });
        expect(row.lastHours).toEqual(new Date(2025, 0, 17));
        expect(row.finish).toEqual(new Date(2026, 0, 1));
    });

    it("falls back to the key when the name is blank", () => {
        const [row] = readHistoryRows(table([["GT-Securit", null, null, null, "Inactive", null, null, null, null, null, 1082, "2026-12-01T00:00:00", null]]));
        expect(row.name).toBe("GT-Securit");
        expect(row.id).toBe("GT-Securit|GT-Securit");
    });
});

describe("closedAsOf", () => {
    const today = new Date(2026, 11, 2, 15);

    it("reads as of the last day with hours, else the last billed day", () => {
        expect(closedAsOf({ lastHours: new Date(2025, 0, 17), lastBilled: new Date(2025, 2, 1) }, today)).toEqual(new Date(2025, 0, 17));
        expect(closedAsOf({ lastHours: null, lastBilled: new Date(2025, 2, 1) }, today)).toEqual(new Date(2025, 2, 1));
    });

    it("never reads past today (future-dated Actual lines) and uses today without any activity", () => {
        expect(closedAsOf({ lastHours: null, lastBilled: new Date(2027, 2, 2) }, today)).toEqual(new Date(2026, 11, 2));
        expect(closedAsOf(undefined, today)).toEqual(new Date(2026, 11, 2));
    });
});
