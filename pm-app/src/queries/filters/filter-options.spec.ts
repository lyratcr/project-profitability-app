import { describe, expect, it } from "vitest";
import { ORG_OPTION_MARKERS } from "@/lib/filters";
import { countryOptions, customerOptions, optionColumns, orgOptions, projectOptions } from "./filter-options";

describe("filter option query factories", () => {
    const factories = [orgOptions(), countryOptions(), customerOptions(), projectOptions()];

    it("target profitmodel with one EVALUATE each", () => {
        for (const f of factories) {
            expect(f.connection).toBe("profitmodel");
            expect(f.query.match(/\bEVALUATE\b/g)).toHaveLength(1);
        }
    });

    it("read dim_project only for the project's PM and status (open item #1 is closed; #31)", () => {
        for (const f of factories) {
            const code = f.query.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
            for (const use of code.match(/dim_project\[[a-z_]+\]/g) ?? [])
                expect(["dim_project[project_manager_name]", "dim_project[project_status]", "dim_project[project_key]"]).toContain(use);
        }
        expect(projectOptions().query).toContain("MAX ( dim_project[project_status] )");
    });

    it("list only the orgs of the viewer's projects, by project org (Ion, 2026-11-17)", () => {
        const code = orgOptions()
            .query.split("\n")
            .filter((l) => !l.trim().startsWith("//"))
            .join("\n");
        // The hierarchy table has no row-level security: the options come from the hours fact, which the role filters.
        expect(code).toContain("fact_profitability_metrics[project_L1]");
        expect(code).toContain("fact_profitability_metrics[project_L3]");
        expect(code).toMatch(/\)\s*IN\s*_projectOrgs/);
        // Project org only: the billing org (revenue fact) doesn't add options.
        expect(code).not.toContain("fact_revenue_metrics");
    });

    it("key metadata by the raw output columns with bracket-free names", () => {
        const all = Object.assign({}, ...factories.map((f) => f.columnMetadata));
        for (const raw of Object.values(optionColumns)) {
            expect(all[raw]).toBeDefined();
            expect(all[raw].name).not.toMatch(/[[\].]/);
        }
    });

    it("narrow customers and projects to the selected org and leave no markers", () => {
        for (const f of [customerOptions({ l1: "BPO" }), projectOptions({ l1: "BPO" })]) {
            expect(f.query).toContain('TREATAS ( { "BPO" }, fact_profitability_metrics[project_L1] )');
            expect(f.query).toContain('TREATAS ( { "BPO" }, fact_revenue_metrics[financial_L1] )');
        }
        for (const f of [customerOptions(), projectOptions()]) {
            expect(f.query).not.toContain(ORG_OPTION_MARKERS.hours.marker);
            expect(f.query).not.toContain(ORG_OPTION_MARKERS.revenue.marker);
            expect(f.query).not.toContain("fact_profitability_metrics[project_L1] )");
            expect(f.query).not.toContain("fact_revenue_metrics[financial_L1] )");
        }
    });

    it("narrow projects to the selected customer as well", () => {
        const q = projectOptions({ l1: "BPO" }, "Parallon").query;
        expect(q).toContain('TREATAS ( { "Parallon" }, fact_profitability_metrics[project_customer] )');
        expect(q).toContain('TREATAS ( { "Parallon" }, fact_revenue_metrics[financial_customer] )');
        expect(q).toContain('TREATAS ( { "BPO" }, fact_profitability_metrics[project_L1] )');
        expect(projectOptions().query).not.toContain("/* @");
        expect(customerOptions().query).not.toContain("/* @");
    });
});
