import { describe, expect, it } from "vitest";
import { seasonFor } from "./season";

describe("seasonFor (Ion, 2026-12-08)", () => {
    it("is Christmas from December 1 to January 6, both included, on the viewer's local date", () => {
        expect(seasonFor(new Date(2026, 11, 1))).toBe("christmas");
        expect(seasonFor(new Date(2026, 11, 8))).toBe("christmas");
        expect(seasonFor(new Date(2026, 11, 31))).toBe("christmas");
        expect(seasonFor(new Date(2027, 0, 1))).toBe("christmas");
        expect(seasonFor(new Date(2027, 0, 6, 23, 59))).toBe("christmas");
    });

    it("is no season the rest of the year", () => {
        expect(seasonFor(new Date(2026, 10, 30, 23, 59))).toBeNull();
        expect(seasonFor(new Date(2027, 0, 7))).toBeNull();
        expect(seasonFor(new Date(2027, 6, 15))).toBeNull();
    });
});
