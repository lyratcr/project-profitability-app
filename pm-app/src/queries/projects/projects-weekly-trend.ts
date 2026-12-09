import type { VisualizationSpec } from "@microsoft/fabric-visuals";
import type { QueryTable } from "@microsoft/rayfin-connector-fabric-semanticmodel";
import { applyFilters } from "@/lib/filters";
import { numberCell } from "@/lib/query-table";
import type { ColumnMetadataMap } from "@/lib/to-data-table";
import query from "./projects-weekly-trend.dax?raw";

/** P6 weekly trend. `filters` = project + the 12-week window (`dateRangeArg` of `trendWindow(…, PROJECT_TREND_WEEKS)`). */
export const projectsTrendColumns = {
    weekStart: "dim_calendar[start_of_week_sun]",
    hours: "[Hours]",
    hoursFixedFee: "[HoursFixedFee]",
    hoursOther: "[HoursOther]",
    plannedHours: "[PlannedHours]",
    variance: "[Variance]",
    posted: "[Posted]",
    billed: "[Billed]",
    week: "[Week]",
    weekKey: "[WeekKey]",
} as const;

/** Weeks in the P6 trend (docs/05_app_design.md: last 12 weeks). */
export const PROJECT_TREND_WEEKS = 12;

/** The variance's format (as `Hours vs Plan Variance %_app`), whole percents (Ion, 2026-11-07), with a true minus (Auxis: deltas carry a sign). */
export const VARIANCE_FORMAT = "+#,0%;−#,0%;0%";

export const trendColumnMetadata: ColumnMetadataMap = {
    [projectsTrendColumns.weekStart]: { name: "WeekStart", displayName: "Week starting" },
    [projectsTrendColumns.hours]: { name: "Hours", displayName: "Synerion hours", format: "#,0" },
    [projectsTrendColumns.hoursFixedFee]: { name: "HoursFixedFee", displayName: "Synerion hours, Fixed Fee projects", format: "#,0" },
    [projectsTrendColumns.hoursOther]: { name: "HoursOther", displayName: "Synerion hours, T&M and other projects", format: "#,0" },
    [projectsTrendColumns.plannedHours]: { name: "PlannedHours", displayName: "Budget hours (Backlog, T&M)", format: "#,0" },
    [projectsTrendColumns.billed]: { name: "Billed", displayName: "Billed in Project Ops", format: "#,0" },
    [projectsTrendColumns.variance]: { name: "Variance", displayName: "Project Ops vs Backlog", format: VARIANCE_FORMAT },
    [projectsTrendColumns.posted]: { name: "Posted", displayName: "Posted in Project Ops" },
    [projectsTrendColumns.week]: { name: "Week", displayName: "Week" },
    [projectsTrendColumns.weekKey]: { name: "WeekKey", displayName: "Week key" },
};

/**
 * Colours for the weekly trend (P6), read by the page from the design-system tokens so the specs never hard-code a hex
 * value.
 */
export interface GlassBarColors {
    /** `--yellow-100`, `--yellow-300`, `--yellow-500`: the gold scale. The bars use `base`, flat (Ion, 2026-12-08). */
    light: string;
    base: string;
    deep: string;
    /** `--ink`: the budget line, in front of the bars. */
    plan: string;
    /** `--blue-300` (`--chart-2`): Project Ops billed hours (Ion, 2026-11-16). */
    billed: string;
    /** `--ink-muted`: secondary marks. */
    muted: string;
    /** `--surface`: the ring around the line's points. */
    ring: string;
    /** Auxis status fills `--positive` / `--negative`. */
    positive: string;
    negative: string;
}

/** Charts that sit under this one reserve the same y-axis width, so their weeks line up. */
export const TREND_Y_AXIS_WIDTH = 46;

/**
 * Fixed Fee hours: a ghost of the same gold (faint fill, thin gold edge), since they have no weekly hour budget to compare
 * with (Ion, 2026-12-08). A plain translucent gold read olive on the dark theme.
 */
const FIXED_FEE_FILL_OPACITY = 0.14;
const FIXED_FEE_EDGE_OPACITY = 0.6;

/**
 * Tooltip text, the same on every mark of a week (Ion, 2026-12-08): the three series and Project Ops vs Backlog, said in
 * words where there is no number (not posted yet, no T&M budget). Formatting only: every number is the query's. A model
 * blank reaches the chart as NaN, so the checks use `isFinite`, not `isValid`.
 */
const TOOLTIP_TEXT = [
    { calculate: "format(datum.Hours, ',.0f') + ' h'", as: "SynerionText" },
    { calculate: "datum.HoursFixedFee > 0 ? format(datum.HoursFixedFee, ',.0f') + ' h' : '—'", as: "FixedFeeText" },
    { calculate: "datum.Posted === 0 ? 'not posted yet' : isFinite(datum.Billed) ? format(datum.Billed, ',.0f') + ' h' : '—'", as: "BilledText" },
    { calculate: "datum.PlannedHours > 0 ? format(datum.PlannedHours, ',.0f') + ' h' : '—'", as: "PlanText" },
    {
        calculate:
            "datum.Posted === 0 ? 'not posted yet' : !isFinite(datum.Variance) ? 'no T&M budget' : abs(datum.Variance) < 0.005 ? '0%' : format(datum.Variance, '+,.0%')",
        as: "VarianceText",
    },
];

export const TREND_TOOLTIP = [
    { field: "Week", type: "ordinal", title: "Week starting" },
    { field: "SynerionText", type: "nominal", title: "Synerion" },
    { field: "FixedFeeText", type: "nominal", title: "· of which Fixed Fee" },
    { field: "BilledText", type: "nominal", title: "Project Ops" },
    { field: "PlanText", type: "nominal", title: "Backlog (T&M)" },
    { field: "VarianceText", type: "nominal", title: "Project Ops vs Backlog" },
];

type Pair = "Synerion" | "Project Ops";

/** Area of the Backlog line's points, in square pixels (Vega-Lite `size`): 8 px across. */
const BACKLOG_POINT_SIZE = 64;

/** Space between weeks and at the ends, as a share of a week's band. */
const X_PADDING_INNER = 0.32;
const X_PADDING_OUTER = 0.16;

/**
 * Weekly hours vs budget, option A (Ion, 2026-12-08; mockup approved the same day): per week a Synerion bar and a Project
 * Ops bar side by side, flat colours, 3px rounded tops, and the T&M budget (Backlog) as a smooth dashed ink line in front.
 * The Synerion bar is solid gold for T&M and other projects, with the hours of Fixed Fee projects (no weekly hour budget)
 * on top as a gold ghost. A week Project Ops hasn't posted yet shows a dashed blue outline where its bar will be, as tall as
 * the hours it will bill (the solid gold part). No variance panel: three series and one variance read ambiguous (Ion,
 * 2026-12-08); Project Ops vs Backlog is in the tooltip. Weeks keep the query's order (`sort: null`: VegaVisual's layered
 * marks order x labels alphabetically and ignore a sort by another field, log 2026-11-04). `plan: false` drops the budget
 * line for a selection with no T&M plan in the window (Fixed Fee only), so it never reads as a flat zero. `weeks` = the
 * rows in the result: with fewer than PROJECT_TREND_WEEKS (a new or closed project) the outer padding grows so each week
 * keeps the width it has in a full chart, centred, instead of a few very wide bars. `paired: false` (no week with a
 * Project Ops bar, e.g. a Fixed Fee project: Project Ops has no hours of work for it) drops the empty Project Ops slot so
 * the Synerion bar sits centred on its week, as wide as in a pair (Ion, 2026-12-08, MOS-401-10).
 */
function weeklySpec(
    glass?: GlassBarColors,
    { plan = true, weeks = PROJECT_TREND_WEEKS, paired = true }: { plan?: boolean; weeks?: number; paired?: boolean } = {},
): VisualizationSpec {
    const gold = glass?.base ?? "#ffcb05";
    const blue = glass?.billed ?? "#14b1e7";
    const ink = glass?.plan ?? "#272425";
    const ring = glass?.ring ?? "#ffffff";
    const x = {
        field: "Week",
        type: "ordinal",
        sort: null,
        title: null,
        scale: { paddingInner: X_PADDING_INNER, paddingOuter: X_PADDING_OUTER + Math.max(0, PROJECT_TREND_WEEKS - weeks) / 2 },
        // Phones (2026-12-08 release check): full labels, every other one when they would touch, never cut to "…" (the
        // page turns off VegaVisual's dynamic label limit, TREND_CAPABILITIES).
        axis: { labelAngle: 0, ticks: false, domain: false, labelPadding: 8, labelOverlap: "parity" },
    };
    // Synerion left, Project Ops right, a thin gap between them. Alone, the Synerion bar is centred with the width it has
    // in a pair: two slots with a 0.14 gap leave each bar 0.86 / 1.86 of the week; one slot with 0.58 padding on each
    // side gives 1 / 2.16, the same.
    const offsetScale = paired ? { domain: ["Synerion", "Project Ops"], paddingInner: 0.14 } : { domain: ["Synerion"], paddingInner: 0, paddingOuter: 0.58 };
    const pair = (group: Pair) => ({
        transform: [{ calculate: `'${group}'`, as: "Pair" }],
        xOffset: { field: "Pair", type: "nominal", scale: offsetScale },
    });
    // One shared hours axis; only the first layer draws it (the others' `axis: null` is merged away by the shared scale).
    const axis = { minExtent: TREND_Y_AXIS_WIDTH, maxExtent: TREND_Y_AXIS_WIDTH, tickCount: 5, format: "~s", domain: false, ticks: false };
    const y = (field: string, withAxis = false) => ({ field, type: "quantitative", title: "Hours", axis: withAxis ? axis : null });
    const bar = { type: "bar", cornerRadiusTopLeft: 3, cornerRadiusTopRight: 3 };
    const tooltip = TREND_TOOLTIP;
    const synerion = pair("Synerion");
    const ops = pair("Project Ops");
    const layer: Record<string, unknown>[] = [
        // The whole Synerion bar as a gold ghost; the solid part is drawn over its lower section next.
        {
            transform: synerion.transform,
            mark: { ...bar, color: gold, fillOpacity: FIXED_FEE_FILL_OPACITY, stroke: gold, strokeOpacity: FIXED_FEE_EDGE_OPACITY, strokeWidth: 1 },
            encoding: { x, xOffset: synerion.xOffset, y: y("Hours", true), tooltip },
        },
        { transform: synerion.transform, mark: { ...bar, color: gold }, encoding: { x, xOffset: synerion.xOffset, y: y("HoursOther"), tooltip } },
    ];
    if (paired)
        layer.push(
            { transform: [...ops.transform, { filter: "isFinite(datum.Billed)" }], mark: { ...bar, color: blue }, encoding: { x, xOffset: ops.xOffset, y: y("Billed"), tooltip } },
            {
                transform: [...ops.transform, { filter: "datum.Posted === 0 && datum.HoursOther > 0" }],
                mark: { ...bar, fillOpacity: 0, stroke: blue, strokeWidth: 1.5, strokeDash: [3, 3] },
                encoding: { x, xOffset: ops.xOffset, y: y("HoursOther"), tooltip },
            },
        );
    if (plan)
        layer.push({
            // Smooth (Ion, 2026-12-08): monotone, so the curve passes through every week's value and never dips below 0.
            // Dashed: the budget is a plan, an assumption (Ion, 2026-11-16).
            mark: {
                type: "line",
                interpolate: "monotone",
                color: ink,
                strokeWidth: 2,
                strokeDash: [6, 4],
                strokeCap: "round",
                // 64 (8 px across, was 36): Ion, 2026-12-08, the points were hard to see.
                point: { filled: true, color: ink, size: BACKLOG_POINT_SIZE, stroke: ring, strokeWidth: 1.5 },
            },
            encoding: { x, y: y("PlannedHours"), tooltip },
        });
    return {
        $schema: "https://vega.github.io/schema/vega-lite/v6.json",
        background: "transparent",
        transform: TOOLTIP_TEXT,
        layer,
        resolve: { scale: { y: "shared" } },
    } as unknown as VisualizationSpec;
}

/**
 * `vegaLiteSpec` is the full chart (budget line, 12 weeks). `specFor(table)` picks the chart for a result: without the
 * budget line when it has no T&M plan, padded when it has fewer weeks, and with the Synerion bar alone and centred when
 * no week has a Project Ops bar. Specs are cached, so a re-render hands the
 * chart the same object and it doesn't redraw.
 */
export function projectsWeeklyTrend({ filters = [], glass }: { filters?: readonly string[]; glass?: GlassBarColors } = {}) {
    const cache = new Map<string, VisualizationSpec>();
    const specFor = (table: QueryTable): VisualizationSpec => {
        const plan = hasTrendPlan(table);
        const weeks = Math.min(table.rows.length, PROJECT_TREND_WEEKS);
        const paired = hasProjectOpsBars(table);
        const key = `${plan}-${weeks}-${paired}`;
        let spec = cache.get(key);
        if (!spec) {
            spec = weeklySpec(glass, { plan, weeks, paired });
            cache.set(key, spec);
        }
        return spec;
    };
    return { connection: "profitmodel", query: applyFilters(query, filters), columnMetadata: trendColumnMetadata, vegaLiteSpec: weeklySpec(glass), specFor } as const;
}

// After the factory on purpose: the template's validate:visual runs the first exported function of the file
// (scripts/visual-input.mjs, findFactoryExport), so projectsWeeklyTrend must stay the first one.
/** True when some week in the result has T&M plan hours: otherwise the chart drops the budget line (`noPlanSpec`). */
export function hasTrendPlan(table: QueryTable): boolean {
    return table.rows.some((_, i) => (numberCell(table, projectsTrendColumns.plannedHours, i) ?? 0) > 0);
}

/**
 * True when some week has a Project Ops bar: Actual hours in Project Ops (any revenue type), or T&M hours (the solid gold part) waiting for a week not
 * posted yet. A Fixed Fee project has neither (Project Ops has no hours of work for it), so its Synerion bars stand alone.
 */
export function hasProjectOpsBars(table: QueryTable): boolean {
    return table.rows.some((_, i) => (numberCell(table, projectsTrendColumns.billed, i) ?? 0) > 0 || (numberCell(table, projectsTrendColumns.hoursOther, i) ?? 0) > 0);
}

/** The series a result draws, so the legend lists only those (Ion, 2026-12-08: no "Fixed Fee projects" key on a T&M project). */
export interface TrendSeries {
    /** Some week has hours on Fixed Fee projects: the gold ghost. */
    fixedFee: boolean;
    /** Some week has a Project Ops bar (`hasProjectOpsBars`). */
    projectOps: boolean;
    /** Some week has T&M plan hours: the budget line (`hasTrendPlan`). */
    plan: boolean;
}

export function trendSeries(table: QueryTable): TrendSeries {
    return {
        fixedFee: table.rows.some((_, i) => (numberCell(table, projectsTrendColumns.hoursFixedFee, i) ?? 0) > 0),
        projectOps: hasProjectOpsBars(table),
        plan: hasTrendPlan(table),
    };
}
