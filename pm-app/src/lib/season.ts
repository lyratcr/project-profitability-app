/**
 * Seasonal touches on the header (Ion, 2026-12-08): a short list of dated seasons, each with its own decoration. The
 * season comes from the viewer's local date, like the week windows (never the service's UTC clock). Decoration only:
 * no number, logo or text changes. Add a season here and its decoration in season-decor.component.tsx.
 */
export type SeasonId = "christmas";

interface SeasonDef {
    id: SeasonId;
    /** First and last day, as [month (1-12), day], both included. A range may run over New Year. */
    from: readonly [number, number];
    to: readonly [number, number];
}

export const SEASONS: readonly SeasonDef[] = [
    // Christmas: December 1 to Epiphany (January 6).
    { id: "christmas", from: [12, 1], to: [1, 6] },
];

/** Month and day as one comparable number: 1201 for December 1. */
const monthDay = (month: number, day: number): number => month * 100 + day;

/** The season of a local date, or null outside every season. */
export function seasonFor(date: Date): SeasonId | null {
    const today = monthDay(date.getMonth() + 1, date.getDate());
    for (const season of SEASONS) {
        const from = monthDay(...season.from);
        const to = monthDay(...season.to);
        const inside = from <= to ? today >= from && today <= to : today >= from || today <= to;
        if (inside) return season.id;
    }
    return null;
}
