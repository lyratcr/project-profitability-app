import { useMemo, useState, type ReactElement } from "react";
import { formatValue } from "@microsoft/fabric-visuals-core";
import { useSemanticModelQuery } from "@/hooks/use-semantic-model-query";
import { budgetTone } from "@/lib/budget-status";
import { describeFilterContext } from "@/lib/filter-context";
import { projectScope, projectScopeArgs, type FilterOptions, type FilterState } from "@/lib/filters";
import { closedAsOf, readHistoryRows, type HistoryRow } from "@/lib/project-history";
import { numberCell } from "@/lib/query-table";
import type { PageDef } from "@/lib/routes";
import { AGGREGATE_ROWS, PROJECTS_FORMATS, projectsHistory, projectsKpiColumns, projectsKpis } from "@/queries/projects";
import { AxCard } from "./ax/ax-card.component";
import { AxPageHeader } from "./ax/ax-page-header.component";
import { ProjectsPage } from "./projects-page.component";
import { QueryStates } from "./query-states.component";

interface ProjectHistoryPageProps {
    page: PageDef;
    filters: FilterState;
    /** The closed projects only (useGlobalFilters limits the options to the tab's status). */
    options: FilterOptions | null;
    params: URLSearchParams;
    onFiltersChange: (next: FilterState) => void;
    now?: Date;
}

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const day = (d: Date | null) => (d === null ? "—" : dateFormat.format(d));
const money = (v: number | null) => (v === null ? "—" : String(formatValue(v, PROJECTS_FORMATS.money)));
const percent = (v: number | null) => (v === null ? "—" : String(formatValue(v, PROJECTS_FORMATS.percent)));
const hours = (v: number | null) => (v === null ? "—" : `${String(formatValue(v, PROJECTS_FORMATS.hours))} h`);

const NOTES = [
    "A project shows here once its project manager closes it in Project Operations (open item #31). Projects still open in Project Operations stay in Project Health.",
    "Project Operations keeps no closing date, so the history reads each project's last day with Synerion hours or Actual revenue.",
] as const;

/**
 * Project History (Ion, 2026-12-02, build plan 6.19, option C of open item #31; mockup approved 2026-12-02): the closed
 * projects, out of Project Health. Several projects: totals and one row per project, most recent activity first. One
 * project: Project Progress as its final result (ProjectsPage `closed`), as of its last activity. Every number is a
 * model measure (projects-history.dax, projects-kpis.dax); the page only lays them out.
 */
export function ProjectHistoryPage({ page, filters, options, params, onFiltersChange, now = new Date() }: ProjectHistoryPageProps): ReactElement {
    const scope = useMemo(() => (options ? projectScope(filters, options, true) : null), [filters, options]);
    const single = filters.project !== undefined;
    const empty = scope !== null && scope.length === 0;
    const ready = scope !== null && scope.length > 0;
    const queries = useMemo(() => {
        const project = projectScopeArgs(scope);
        return { history: projectsHistory({ filters: project }), kpis: projectsKpis({ filters: project }) };
    }, [scope]);
    const history = useSemanticModelQuery({ connection: queries.history.connection, query: ready ? queries.history.query : "" });
    const kpis = useSemanticModelQuery({ connection: queries.kpis.connection, query: ready && !single ? queries.kpis.query : "" });
    const open = (key: string | undefined) => onFiltersChange({ ...filters, project: key });

    if (single && filters.project !== undefined) {
        const key = filters.project;
        return (
            <QueryStates result={history} shape="kpi" title="Project history" allowEmpty>
                {(table) => {
                    const row = readHistoryRows(table).find((r) => r.key === key);
                    const asOf = closedAsOf(row, now);
                    return (
                        <ProjectsPage
                            page={page}
                            filters={filters}
                            options={options}
                            params={params}
                            onFiltersChange={onFiltersChange}
                            now={now}
                            closed={{ asOf, banner: <ClosedBanner row={row} onBack={() => open(undefined)} />, summary: <ClosedSummary row={row} /> }}
                        />
                    );
                }}
            </QueryStates>
        );
    }

    const count = scope?.length ?? 0;
    return (
        <section aria-labelledby="page-title" className="flex flex-col gap-6">
            <AxPageHeader title={page.title} purpose={page.purpose} context={describeFilterContext(page, filters, options, now)} notes={NOTES} />
            {empty ? (
                <div className="ax-card text-300 text-muted-foreground">
                    <p className="m-0">No closed projects match these filters. A project shows here once its project manager closes it in Project Operations.</p>
                </div>
            ) : (
                <>
                    <QueryStates result={kpis} shape="kpi" title="Closed projects totals" emptyMessage="These projects have no plan or revenue in the model.">
                        {(table) => {
                            // No SOW left (closed projects often lose their Backlog): the model's % reads 0, so show no share instead.
                            const planned = numberCell(table, projectsKpiColumns.planned);
                            const progress = planned === null ? null : numberCell(table, projectsKpiColumns.progress);
                            const tone = budgetTone("progress", progress);
                            return (
                                <div className="grid grid-cols-2 gap-grid lg:grid-cols-4" aria-label="Closed projects totals">
                                    <Kpi label="Closed projects" value={String(count)} note="In this selection" />
                                    <Kpi label="SOW" value={money(planned)} note={planned === null ? "No Backlog left in the model" : "Backlog, whole plan"} />
                                    <Kpi label="Billed" value={money(numberCell(table, projectsKpiColumns.billed))} note="Actual, whole project" />
                                    <Kpi
                                        label="Final % of SOW"
                                        value={tone ? <span className={`ax-var-pill is-lg is-${tone}`}>{percent(progress)}</span> : percent(progress)}
                                        note="Billed ÷ SOW"
                                    />
                                </div>
                            );
                        }}
                    </QueryStates>
                    <AxCard title="Closed projects" subtitle="Whole project life · most recent activity first · pick a project to open its history">
                        <QueryStates result={history} shape="table" title="Closed projects" emptyMessage="These projects have no hours, plan or revenue in the model.">
                            {(table) => <HistoryTable rows={readHistoryRows(table)} onPick={(key) => open(key)} />}
                        </QueryStates>
                    </AxCard>
                </>
            )}
        </section>
    );
}

function Kpi({ label, value, note }: { label: string; value: ReactElement | string; note: string }): ReactElement {
    return (
        // Everything centred in the card (Ion, 2026-12-02).
        <div className="ax-card text-center">
            <div className="ax-kpi-label">{label}</div>
            {/* Two cards a row on phones: the value shrinks with the screen so "$4,271,383" stays inside the card. */}
            <div className="ax-kpi-value" style={{ fontSize: "clamp(20px, 6vw, 30px)" }}>
                {value}
            </div>
            <div className="ax-kpi-foot justify-center">{note}</div>
        </div>
    );
}

function HistoryTable({ rows, onPick }: { rows: readonly HistoryRow[]; onPick: (key: string) => void }): ReactElement {
    const [all, setAll] = useState(false);
    const shown = all ? rows : rows.slice(0, AGGREGATE_ROWS);
    return (
        <>
            <div className="overflow-x-auto">
                <table className="ax-table ax-pace-table w-full">
                    <caption className="sr-only">Closed projects</caption>
                    <thead>
                        <tr>
                            <th scope="col">Project</th>
                            <th scope="col">Project manager</th>
                            <th scope="col" className="ax-center">Status</th>
                            <th scope="col" className="ax-center">Last hours</th>
                            <th scope="col" className="ax-center">Last billed</th>
                            <th scope="col" className="ax-center">SOW</th>
                            <th scope="col" className="ax-center">Billed</th>
                            <th scope="col" className="ax-center">% of SOW</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.map((row) => {
                            // Without a SOW the model's % reads 0: show no share rather than a green 0%.
                            const progress = row.planned === null ? null : row.progress;
                            const tone = budgetTone("progress", progress);
                            return (
                                <tr key={row.id}>
                                    <th scope="row" className="text-left font-normal">
                                        <button type="button" className="ax-link-button" onClick={() => onPick(row.key)} title={`Open ${row.name}`}>
                                            {row.name}
                                        </button>
                                        {row.customer && <span className="block text-200 text-muted-foreground">{row.customer}</span>}
                                    </th>
                                    <td>{row.pm ?? "—"}</td>
                                    <td className="ax-center whitespace-nowrap">{row.reason ?? "Closed"}</td>
                                    <td className="ax-center whitespace-nowrap tabular-nums">{day(row.lastHours)}</td>
                                    <td className="ax-center whitespace-nowrap tabular-nums">{day(row.lastBilled)}</td>
                                    <td className="ax-center whitespace-nowrap tabular-nums">{money(row.planned)}</td>
                                    <td className="ax-center whitespace-nowrap tabular-nums">{money(row.billed)}</td>
                                    <td className="ax-center">{tone ? <span className={`ax-var-pill is-${tone}`}>{percent(progress)}</span> : percent(progress)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="text-200 text-muted-foreground">
                    Showing {shown.length} of {rows.length} closed project{rows.length === 1 ? "" : "s"} with hours, a plan or revenue
                </span>
                {shown.length < rows.length && (
                    <button type="button" className="ax-show-all" onClick={() => setAll(true)}>
                        Show all {rows.length} projects
                    </button>
                )}
            </div>
            <p className="caption m-0 mt-3 text-muted-foreground">
                Status: Closed by PM, or Inactive (made inactive in Project Operations without closing). SOW = whole plan (Backlog); Billed = Actual revenue over
                the whole project. Some closed projects have no Backlog left in the model: their SOW and % of SOW show "—".
            </p>
        </>
    );
}

function ClosedBanner({ row, onBack }: { row: HistoryRow | undefined; onBack: () => void }): ReactElement {
    return (
        <div role="status" className="ax-liquid-pane flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-muted px-4 py-3 text-300">
            <span>
                <strong className="font-semibold">{row?.reason === "Inactive" ? "Inactive in Project Operations" : "Closed in Project Operations"}</strong>
                <span className="text-muted-foreground">
                    {" "}
                    · last hours {day(row?.lastHours ?? null)} · last billed {day(row?.lastBilled ?? null)} · planned finish {day(row?.finish ?? null)}
                </span>
            </span>
            <button type="button" className="ax-link-button ml-auto" onClick={onBack}>
                All closed projects
            </button>
        </div>
    );
}

function ClosedSummary({ row }: { row: HistoryRow | undefined }): ReactElement {
    const items = [
        { label: "Status", value: row?.reason ?? "Closed" },
        { label: "Hours logged", value: hours(row?.hours ?? null) },
        { label: "Last day with hours", value: day(row?.lastHours ?? null) },
        { label: "Last day billed", value: day(row?.lastBilled ?? null) },
        { label: "Planned finish", value: day(row?.finish ?? null) },
        { label: "Project manager", value: row?.pm ?? "—" },
    ];
    return (
        <AxCard className="h-full" title="Whole project" subtitle="Synerion hours and Project Operations dates, whole project life">
            <dl className="m-0 flex flex-col">
                {items.map((it) => (
                    <div key={it.label} className="flex items-baseline justify-between gap-3 border-t border-[var(--line)] py-2 first:border-t-0">
                        <dt className="m-0 text-300 text-muted-foreground">{it.label}</dt>
                        <dd className="m-0 text-300 font-semibold tabular-nums">{it.value}</dd>
                    </div>
                ))}
            </dl>
        </AxCard>
    );
}
