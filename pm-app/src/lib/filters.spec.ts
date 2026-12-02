import { describe, expect, it } from "vitest";
import { thisWeek } from "./weeks";
import {
    FILTERS_PLACEHOLDER,
    ORG_OPTION_MARKERS,
    CUSTOMER_OPTION_MARKERS,
    applyCustomerToOptions,
    applyFilters,
    applyOrgToOptions,
    coercePeriod,
    dateRangeArg,
    describeMonthComparison,
    monthWindow,
    daxString,
    describePeriod,
    filterArgs,
    lastCompleteMonth,
    monthPeriod,
    optionsForStatus,
    parsePeriod,
    projectScope,
    periodChoices,
    readFilters,
    readOrg,
    writeFilters,
    type FilterKey,
    type FilterOptions,
} from "./filters";

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d);
const today = day(2026, 11, 4);

// Shapes and sample values as returned by the option queries on the published model.
const options: FilterOptions = {
    org: [
        ["BPO", "BOS", "POD0"],
        ["BPO", "BOS", "POD1"],
        ["BPO", "FAO", "MGMT"],
    ],
    countries: ["Colombia", "Costa Rica", "United States"],
    customers: ["\nNY Municipal Credit", "Access Corporation  "],
    projects: [
        { key: "PAR-401-01", name: "PAR-401-01 Project", pm: null, status: "Active" },
        { key: "ZZZ-101-01", name: null, pm: null, status: "Active" },
    ],
    pms: [],
};

describe("parsePeriod", () => {
    it("parses each kind into inclusive local days", () => {
        expect(parsePeriod("m:2026-09")).toMatchObject({ kind: "month", start: day(2026, 9, 1), end: day(2026, 9, 30) });
        expect(parsePeriod("q:2026-Q3")).toMatchObject({ kind: "quarter", start: day(2026, 7, 1), end: day(2026, 9, 30) });
        expect(parsePeriod("ytd:2026-09")).toMatchObject({ kind: "ytd", start: day(2026, 1, 1), end: day(2026, 9, 30) });
        expect(parsePeriod("r:2026-10-27..2026-11-02")).toMatchObject({ kind: "range", start: day(2026, 10, 27), end: day(2026, 11, 2) });
        expect(parsePeriod("m:2024-02")?.end).toEqual(day(2024, 2, 29));
    });

    it("rejects malformed or impossible values", () => {
        for (const bad of [null, "", "m:2026-13", "m:2026-9", "q:2026-Q5", "r:2026-11-02..2026-10-27", "r:2026-02-30..2026-03-01", "m:2026-09;DROP"]) {
            expect(parsePeriod(bad)).toBeNull();
        }
    });
});

describe("lastCompleteMonth / coercePeriod / periodChoices", () => {
    it("defaults to the last complete month before the viewer's date", () => {
        expect(lastCompleteMonth(today).token).toBe("m:2026-10");
        expect(lastCompleteMonth(day(2026, 1, 15)).token).toBe("m:2025-12");
    });

    it("forces monthly pages to a single month", () => {
        expect(coercePeriod(parsePeriod("q:2026-Q3")!, ["month"], today).token).toBe("m:2026-09");
        expect(coercePeriod(parsePeriod("ytd:2026-12")!, ["month"], today).token).toBe("m:2026-10");
        const month = monthPeriod(2026, 9);
        expect(coercePeriod(month, ["month"], today)).toBe(month);
    });

    it("lists months, quarters and YTD from January 2025 to the current month", () => {
        const months = periodChoices("month", today);
        expect(months[0].token).toBe("m:2026-11");
        expect(months.at(-1)!.token).toBe("m:2025-01");
        expect(months).toHaveLength(23);
        expect(periodChoices("quarter", today).map((p) => p.token)).toEqual([
            "q:2026-Q4", "q:2026-Q3", "q:2026-Q2", "q:2026-Q1", "q:2025-Q4", "q:2025-Q3", "q:2025-Q2", "q:2025-Q1",
        ]);
        expect(periodChoices("ytd", today).map((p) => p.token)).toEqual(["ytd:2026-10", "ytd:2025-12"]);
    });

    it("describes periods in words", () => {
        expect(describePeriod(monthPeriod(2026, 9))).toBe("September 2026");
        expect(describePeriod(parsePeriod("q:2026-Q3")!)).toBe("Q3 2026");
        expect(describePeriod(parsePeriod("ytd:2026-09")!)).toBe("YTD 2026 (Jan – Sep)");
    });
});

describe("readFilters / writeFilters", () => {
    it("keeps only values that exist in the model's option lists", () => {
        const params = new URLSearchParams({
            period: "m:2026-09",
            country: "Costa Rica",
            customer: "Access Corporation  ",
            project: "PAR-401-01",
            l1: "BPO",
            l2: "BOS",
            l3: "POD1",
        });
        expect(readFilters(params, today, options)).toEqual({
            period: monthPeriod(2026, 9),
            week: thisWeek(today),
            org: { l1: "BPO", l2: "BOS", l3: "POD1" },
            country: "Costa Rica",
            customer: "Access Corporation  ",
            project: "PAR-401-01",
        });
    });

    it("drops unknown values, broken hierarchy paths and bad periods", () => {
        const params = new URLSearchParams({ period: "m:2026-13", country: "Narnia", customer: 'x" ) )', project: "NOPE", l1: "BPO", l2: "XXX", l3: "POD1" });
        expect(readFilters(params, today, options)).toEqual({ period: lastCompleteMonth(today), week: thisWeek(today), org: { l1: "BPO" } });
    });

    it("resolves only the period while options are loading", () => {
        const params = new URLSearchParams({ period: "q:2026-Q3", country: "Costa Rica" });
        expect(readFilters(params, today, null)).toEqual({ period: parsePeriod("q:2026-Q3"), week: thisWeek(today), org: {} });
    });

    it("round-trips state and removes 'All' keys", () => {
        const start = new URLSearchParams({ period: "m:2026-09", country: "Colombia", other: "keep" });
        const next = writeFilters(start, { period: parsePeriod("ytd:2026-09")!, week: thisWeek(today), org: {}, project: "PAR-401-01" });
        expect(next.get("period")).toBe("ytd:2026-09");
        expect(next.has("country")).toBe(false);
        expect(next.get("project")).toBe("PAR-401-01");
        expect(next.get("other")).toBe("keep");
        expect(readFilters(next, today, options).project).toBe("PAR-401-01");
    });
});

describe("DAX helper", () => {
    const all = new Set<FilterKey>(["period", "org", "country", "customer", "project"]);

    it("escapes string literals", () => {
        expect(daxString('A "quoted" name')).toBe('"A ""quoted"" name"');
        expect(daxString("\nNY Municipal Credit")).toBe('"\nNY Municipal Credit"');
    });

    it("builds the period as a dim_calendar[date] range", () => {
        expect(filterArgs({ period: monthPeriod(2026, 9), week: thisWeek(today), org: {} }, all)).toEqual([
            "KEEPFILTERS ( DATESBETWEEN ( dim_calendar[date], DATE ( 2026, 9, 1 ), DATE ( 2026, 9, 30 ) ) )",
        ]);
    });

    it("filters customer and project on both facts (open item #1) and country on hours", () => {
        const args = filterArgs({ period: monthPeriod(2026, 9), week: thisWeek(today), org: {}, country: "Costa Rica", customer: "Access Corporation  ", project: "PAR-401-01" }, all);
        expect(args).toContain('KEEPFILTERS ( TREATAS ( { "Costa Rica" }, fact_profitability_metrics[employee_country] ) )');
        expect(args).toContain('KEEPFILTERS ( TREATAS ( { "Access Corporation  " }, fact_profitability_metrics[project_customer] ) )');
        expect(args).toContain('KEEPFILTERS ( TREATAS ( { "Access Corporation  " }, fact_revenue_metrics[financial_customer] ) )');
        expect(args).toContain('KEEPFILTERS ( TREATAS ( { "PAR-401-01" }, fact_profitability_metrics[project_key] ) )');
        expect(args).toContain('KEEPFILTERS ( TREATAS ( { "PAR-401-01" }, fact_revenue_metrics[project_key] ) )');
        expect(args.join("\n")).not.toMatch(/dim_project/);
    });

    it("applies the master hierarchy level by level", () => {
        const args = filterArgs({ period: monthPeriod(2026, 9), week: thisWeek(today), org: { l1: "BPO", l2: "BOS" } }, new Set<FilterKey>(["org"]));
        expect(args).toEqual([
            'KEEPFILTERS ( TREATAS ( { "BPO" }, dim_hierarchy_master[L1] ) )',
            'KEEPFILTERS ( TREATAS ( { "BOS" }, dim_hierarchy_master[L2] ) )',
        ]);
    });

    it("applies only the filters the page uses", () => {
        const args = filterArgs({ period: monthPeriod(2026, 9), week: thisWeek(today), org: { l1: "BPO" }, country: "Colombia" }, new Set<FilterKey>(["period"]));
        expect(args).toHaveLength(1);
    });

    it("inserts filter arguments at the marker", () => {
        const query = `EVALUATE\nSUMMARIZECOLUMNS (\n    ${FILTERS_PLACEHOLDER}\n    "Hours", [Synerion Hours_app]\n)`;
        expect(applyFilters(query, ["A", "B"])).toBe('EVALUATE\nSUMMARIZECOLUMNS (\n    A,\n    B,\n    \n    "Hours", [Synerion Hours_app]\n)');
        expect(applyFilters(query, [])).toBe('EVALUATE\nSUMMARIZECOLUMNS (\n    \n    "Hours", [Synerion Hours_app]\n)');
    });

    it("refuses queries without exactly one marker", () => {
        expect(() => applyFilters("EVALUATE ROW ( \"x\", 1 )", [])).toThrow(/exactly one/);
        expect(() => applyFilters(`${FILTERS_PLACEHOLDER} ${FILTERS_PLACEHOLDER}`, [])).toThrow(/exactly one/);
    });
});

describe("org-dependent option lists", () => {
    const query = `VAR _h = CALCULATETABLE ( DISTINCT ( t[c] ) ${ORG_OPTION_MARKERS.hours.marker} )
VAR _r = CALCULATETABLE ( DISTINCT ( u[c] ) ${ORG_OPTION_MARKERS.revenue.marker} )`;

    it("reads the org only along a valid L1 > L2 > L3 path", () => {
        expect(readOrg(new URLSearchParams({ l1: "BPO", l2: "BOS", l3: "POD1" }), options.org)).toEqual({ l1: "BPO", l2: "BOS", l3: "POD1" });
        expect(readOrg(new URLSearchParams({ l1: "BPO", l2: "MGMT" }), options.org)).toEqual({ l1: "BPO" });
        expect(readOrg(new URLSearchParams({ l2: "BOS" }), options.org)).toEqual({});
    });

    it("removes the markers when no org is selected", () => {
        expect(applyOrgToOptions(query, {})).toBe("VAR _h = CALCULATETABLE ( DISTINCT ( t[c] )  )\nVAR _r = CALCULATETABLE ( DISTINCT ( u[c] )  )");
    });

    it("filters hours on project org and revenue on financial org, level by level", () => {
        const out = applyOrgToOptions(query, { l1: "BPO", l2: "BOS" });
        expect(out).toContain('t[c] ) , KEEPFILTERS ( TREATAS ( { "BPO" }, fact_profitability_metrics[project_L1] ) ), KEEPFILTERS ( TREATAS ( { "BOS" }, fact_profitability_metrics[project_L2] ) ) )');
        expect(out).toContain('u[c] ) , KEEPFILTERS ( TREATAS ( { "BPO" }, fact_revenue_metrics[financial_L1] ) ), KEEPFILTERS ( TREATAS ( { "BOS" }, fact_revenue_metrics[financial_L2] ) ) )');
        expect(out).not.toMatch(/dim_hierarchy_master/);
    });

    it("escapes org values and refuses queries without both markers", () => {
        expect(applyOrgToOptions(query, { l1: 'A"B' })).toContain('{ "A""B" }');
        expect(() => applyOrgToOptions("EVALUATE x", {})).toThrow(/exactly one/);
    });
});

describe("customer-dependent project list", () => {
    const query = `A ${CUSTOMER_OPTION_MARKERS.hours.marker} B ${CUSTOMER_OPTION_MARKERS.revenue.marker} C`;

    it("removes the markers without a customer", () => {
        expect(applyCustomerToOptions(query, undefined)).toBe("A  B  C");
    });

    it("filters hours on project_customer and revenue on financial_customer, escaped", () => {
        expect(applyCustomerToOptions(query, 'Walk-On"s')).toBe(
            'A , KEEPFILTERS ( TREATAS ( { "Walk-On""s" }, fact_profitability_metrics[project_customer] ) ) B , KEEPFILTERS ( TREATAS ( { "Walk-On""s" }, fact_revenue_metrics[financial_customer] ) ) C',
        );
    });

    it("refuses queries without both markers", () => {
        expect(() => applyCustomerToOptions("EVALUATE x", "A")).toThrow(/exactly one/);
    });
});

describe("week filter", () => {
    it("reads the week from the URL and falls back to the default week", () => {
        expect(readFilters(new URLSearchParams({ week: "w:2026-10-25" }), today, null).week.token).toBe("w:2026-10-25");
        expect(readFilters(new URLSearchParams({ week: "w:2026-10-26" }), today, null).week.token).toBe("w:2026-11-01");
        // Monday morning: the review week (last week) is the default
        expect(readFilters(new URLSearchParams(), new Date(2026, 10, 2, 9), null).week.token).toBe("w:2026-10-25");
    });

    it("writes the week token", () => {
        const state = readFilters(new URLSearchParams({ week: "w:2026-10-18" }), today, null);
        expect(writeFilters(new URLSearchParams(), state).get("week")).toBe("w:2026-10-18");
    });

    it("sends a past week as Sunday–Saturday and the current week up to today", () => {
        const past = readFilters(new URLSearchParams({ week: "w:2026-10-25" }), today, null);
        expect(filterArgs(past, new Set<FilterKey>(["week"]))).toEqual([
            "KEEPFILTERS ( DATESBETWEEN ( dim_calendar[date], DATE ( 2026, 10, 25 ), DATE ( 2026, 10, 31 ) ) )",
        ]);
        const current = readFilters(new URLSearchParams(), today, null);
        expect(filterArgs(current, new Set<FilterKey>(["week"]))).toEqual([
            "KEEPFILTERS ( DATESBETWEEN ( dim_calendar[date], DATE ( 2026, 11, 1 ), DATE ( 2026, 11, 4 ) ) )",
        ]);
    });
});

describe("dateRangeArg", () => {
    it("writes a dim_calendar[date] range like the period filter", () => {
        expect(dateRangeArg(new Date(2026, 4, 3), new Date(2026, 9, 31))).toBe(
            "KEEPFILTERS ( DATESBETWEEN ( dim_calendar[date], DATE ( 2026, 5, 3 ), DATE ( 2026, 10, 31 ) ) )",
        );
    });
});

describe("monthWindow", () => {
    it("covers 12 calendar months ending with the period's last month", () => {
        expect(monthWindow(new Date(2026, 9, 31))).toEqual({ start: new Date(2025, 10, 1), end: new Date(2026, 9, 31) });
    });

    it("crosses the year and takes another month count", () => {
        expect(monthWindow(new Date(2026, 1, 28), 6)).toEqual({ start: new Date(2025, 8, 1), end: new Date(2026, 1, 28) });
    });
});

describe("describeMonthComparison", () => {
    it("names the previous month for a month, across the year", () => {
        expect(describeMonthComparison(monthPeriod(2026, 10))).toBe("vs September 2026");
        expect(describeMonthComparison(monthPeriod(2026, 1))).toBe("vs December 2025");
    });

    it("describes other periods as the same days a month earlier", () => {
        expect(describeMonthComparison(parsePeriod("q:2026-Q3")!)).toBe("vs the same days one month earlier");
    });
});

describe("project status per tab (open item #31, 6.19)", () => {
    const today = day(2026, 12, 2);
    const mixed: FilterOptions = {
        org: [],
        countries: [],
        customers: [],
        projects: [
            { key: "KWP-401-01", name: "KWP", pm: "Ana", status: "Active" },
            { key: "PEP-402-06", name: "PEP", pm: "Bessy", status: "Closed" },
            { key: "GT-Securit", name: "GT", pm: "Ana", status: "Closed" },
        ],
        pms: ["Ana", "Bessy"],
    };

    it("keeps only the tab's projects and their PMs", () => {
        const closed = optionsForStatus(mixed, "Closed");
        expect(closed.projects.map((p) => p.key)).toEqual(["PEP-402-06", "GT-Securit"]);
        expect(closed.pms).toEqual(["Ana", "Bessy"]);
        const active = optionsForStatus(mixed, "Active");
        expect(active.projects.map((p) => p.key)).toEqual(["KWP-401-01"]);
        expect(active.pms).toEqual(["Ana"]);
        expect(optionsForStatus(mixed, undefined)).toBe(mixed);
    });

    it("sends the whole tab list when nothing narrows it, so the other status never reaches a query", () => {
        const closed = optionsForStatus(mixed, "Closed");
        const state = readFilters(new URLSearchParams(), today, closed);
        expect(projectScope(state, closed)).toBeNull();
        expect(projectScope(state, closed, true)).toEqual(["PEP-402-06", "GT-Securit"]);
        expect(projectScope({ ...state, pm: "Bessy" }, closed, true)).toEqual(["PEP-402-06"]);
    });

    it("drops a project of the other tab from the URL", () => {
        const active = optionsForStatus(mixed, "Active");
        expect(readFilters(new URLSearchParams({ project: "PEP-402-06" }), today, active).project).toBeUndefined();
        expect(readFilters(new URLSearchParams({ project: "KWP-401-01" }), today, active).project).toBe("KWP-401-01");
    });
});
