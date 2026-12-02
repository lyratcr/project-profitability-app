import type { FilterKey, PeriodKind } from "./filters";

/**
 * App pages (docs/05_app_design.md § 3). Routing is hash-based (`#/effort`) so deep links
 * work on Fabric static hosting without server rewrites; page state goes in the hash query.
 */
export interface PageDef {
    id: PageId;
    path: `/${string}`;
    /** Short tab label. */
    label: string;
    title: string;
    purpose: string;
    /** Build plan task that delivers the page. */
    task: string;
    /** Global filters shown on the page and applied to its queries. */
    filters: readonly FilterKey[];
    /** Period kinds the page accepts (P5 is monthly by design). */
    periodKinds: readonly PeriodKind[];
    /**
     * Project Ops status of the projects the page covers (open item #31, Ion 2026-12-02): Project Health shows the
     * active projects, Project History the closed ones. Pages without it don't use the project list.
     */
    projectStatus?: ProjectStatus;
}

/** `dim_project[project_status]`, written by gold from Project Ops (the PMs close their projects). */
export type ProjectStatus = "Active" | "Closed";

// PM app pages (Ion, 2026-11-16; tab labels "Project Health" and "Resource Utilization"): Project Progress, moved out of the executive app (app/, P1-P5), is the home page;
// it works by Sunday-Saturday week (lib/weeks.ts) instead of a period. Resource Utilization is a placeholder tab for now
// (an urgent need in the company; to be designed later, build plan task 6.8): no filters, no data. Resource Allocation (Ion,
// 2026-11-18, task 6.17; first version 2026-11-19, components/resource-allocation-page) has its own filters (role, L1, month),
// not the global filter bar. Tab order (Ion, 2026-11-19): Project Health, Resource Allocation (further along), Resource Utilization.
// Project History (Ion, 2026-12-02, task 6.19, option C of open item #31): the closed projects, out of Project Health,
// with their final budget and whole history; second tab, as in the approved mockup.
export type PageId = "projects" | "history" | "utilization" | "allocation";

export const PAGES: readonly PageDef[] = [
    { id: "projects", path: "/projects", label: "Project Health", title: "Project Progress", purpose: "Progress of my projects against plan, and the Monday timesheet review.", task: "4.1", filters: ["org", "customer", "pm", "project"], periodKinds: [], projectStatus: "Active" },
    { id: "history", path: "/history", label: "Project History", title: "Project History", purpose: "Closed projects: how each one ended, and its whole history.", task: "6.19", filters: ["org", "customer", "pm", "project"], periodKinds: [], projectStatus: "Closed" },
    { id: "allocation", path: "/allocation", label: "Resource Allocation", title: "Resource Allocation", purpose: "Who is planned on which projects, week by week, and who is free.", task: "6.17", filters: [], periodKinds: [] },
    { id: "utilization", path: "/utilization", label: "Resource Utilization", title: "Resource Utilization", purpose: "How the team members' time is used.", task: "6.8", filters: [], periodKinds: [] },
];

export const DEFAULT_PAGE: PageDef = PAGES[0];

export interface Route {
    page: PageDef;
    /** Query parameters after `?` in the hash (page state). */
    params: URLSearchParams;
}

/** Parses `#/path?query`. Unknown or empty paths resolve to the default page. */
export function parseHash(hash: string): Route {
    const raw = hash.startsWith("#") ? hash.slice(1) : hash;
    const [path, query = ""] = raw.split("?", 2);
    const normalized = path.replace(/\/+$/, "").toLowerCase();
    const page = PAGES.find((p) => p.path === normalized) ?? DEFAULT_PAGE;
    return { page, params: new URLSearchParams(query) };
}

export function pageHref(page: PageDef, params?: URLSearchParams): string {
    const query = params?.toString();
    return `#${page.path}${query ? `?${query}` : ""}`;
}
