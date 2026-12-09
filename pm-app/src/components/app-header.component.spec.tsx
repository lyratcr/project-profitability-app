import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { VisualTheme } from "@microsoft/fabric-visuals-core";
import { ThemeContext } from "@/hooks/theme.context";
import { PAGES } from "@/lib/routes";
import { AppHeader } from "./app-header.component";

const hook = vi.hoisted(() => ({ result: undefined as unknown }));

vi.mock("@/hooks/use-semantic-model-query", () => ({
    useSemanticModelQuery: () => hook.result,
}));

// Column shape exactly as returned by data-freshness.dax on the published model.
const columns = [
    { name: "[Last Synerion Date]", dataType: "DateTime" },
    { name: "[Last Revenue Date]", dataType: "DateTime" },
    { name: "[Last Refresh]", dataType: "String" },
];
const success = (rows: unknown[][]) => ({
    data: { status: "success", table: { columns, rows } },
    isLoading: false,
    error: undefined,
    refetch: async () => {},
});

const wednesday = new Date(2026, 10, 4);

function renderHeader(today = wednesday) {
    return render(
        <ThemeContext.Provider value={{ isDark: false, toggleTheme: () => {}, theme: {} as VisualTheme }}>
            <AppHeader current={PAGES[0]} today={today} />
        </ThemeContext.Provider>,
    );
}

describe("AppHeader", () => {
    beforeEach(() => {
        hook.result = { data: undefined, isLoading: true, error: undefined, refetch: async () => {} };
    });

    it("shows the PM app name and a tab per page, marking the current one", () => {
        renderHeader();
        expect(screen.getByText("PM Performance Hub")).toBeInTheDocument();
        const tabs = screen.getAllByRole("tab");
        expect(tabs.map((t) => t.textContent)).toEqual(["Project Health", "Project History", "Resource Allocation", "Resource Utilization"]);
        // One decorative icon per tab (Ion, 2026-12-08); the label stays the tab's name.
        expect(tabs.every((t) => t.querySelector("svg[aria-hidden='true']") !== null)).toBe(true);
        expect(tabs.map((t) => t.getAttribute("title"))).toEqual(["Project Health", "Project History", "Resource Allocation", "Resource Utilization"]);
        expect(screen.getByRole("tab", { name: "Project History" })).toHaveAttribute("href", "#/history");
        expect(screen.getByRole("tab", { current: "page" })).toHaveTextContent("Project Health");
        expect(screen.getByRole("tab", { name: "Resource Utilization" })).toHaveAttribute("href", "#/utilization");
        expect(screen.getByRole("tab", { name: "Resource Allocation" })).toHaveAttribute("href", "#/allocation");
    });

    it("puts snow and a snowflake on the app name at Christmas only (Ion, 2026-12-08)", () => {
        const { container, unmount } = renderHeader(new Date(2026, 11, 8));
        // The name reads the same; the snow and drips are decoration around it.
        expect(container.querySelector(".ax-header-title")?.textContent).toBe("PM Performance Hub");
        expect(screen.getByTestId("season-snow")).toHaveAttribute("aria-hidden", "true");
        expect(container.querySelector(".ax-season-flake")).not.toBeNull();
        // Drips never on a letter that hides them (Ion, mockup B): the two spaces between words and the "m" of Performance.
        const anchors = [...container.querySelectorAll(".ax-season-anchor")].filter((a) => a.querySelector("[data-testid='season-drip']"));
        expect(anchors.map((a) => a.textContent)).toEqual([" ", "m", " "]);
        unmount();
        // The rest of the year (here November 4): the plain name.
        const plain = renderHeader();
        expect(screen.queryByTestId("season-snow")).toBeNull();
        expect(plain.container.querySelector(".ax-season-flake")).toBeNull();
    });

    it("shows a loading placeholder for the data dates", () => {
        renderHeader();
        expect(screen.getByLabelText("Loading data dates")).toBeInTheDocument();
    });

    it("shows the error category instead of dates when the query fails", () => {
        hook.result = {
            data: { status: "error", error: { category: "api", message: "Forbidden" } },
            isLoading: false,
            error: "Forbidden",
            refetch: async () => {},
        };
        renderHeader();
        expect(screen.getByRole("alert")).toHaveTextContent("Data dates unavailable (api)");
    });

    it("shows the data dates and no warning when hours are current", () => {
        hook.result = success([["2026-11-03T00:00:00.000", "2026-10-30T00:00:00.000", "11/04/2026 09:14 EST"]]);
        renderHeader();
        expect(screen.getByText("Nov 3, 2026")).toBeInTheDocument();
        expect(screen.getByText("Oct 30, 2026")).toBeInTheDocument();
        expect(screen.getByText("11/04/2026 09:14 EST")).toBeInTheDocument();
        expect(screen.queryByRole("status")).toBeNull();
    });

    it("warns when hours stop before the end of the last complete week (Saturday)", () => {
        hook.result = success([["2026-10-17T00:00:00.000", "2026-10-30T00:00:00.000", "11/04/2026 09:14 EST"]]);
        renderHeader();
        expect(screen.getByRole("status")).toHaveTextContent("Hours are not current: last day loaded is Oct 17, 2026.");
    });

    it("shows em dashes when the model returns blanks", () => {
        hook.result = success([[null, null, null]]);
        renderHeader();
        expect(screen.getAllByText("—")).toHaveLength(3);
        expect(screen.queryByRole("status")).toBeNull();
    });

});
