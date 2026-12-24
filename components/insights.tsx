import Link from "next/link";
import type { Route } from "next";

import { CopyButton } from "@/components/copy-button";
import { explorerHref, type ExplorerResult } from "@/src/server/release-insights/explorer";
import type { ChangeRow, CompanyGrowth, DisclosureClaim, DisclosurePackage, Growth, LatestCycle, MetricKey, ReleaseChange } from "@/src/server/release-insights/reader";
import { companyHref } from "@/src/ui/company-slugs";
import { changePercent, compactUsd, metricNames, periodNames, reasonText, releaseNumber } from "@/src/ui/product-format";

export type Point = { label: string; value: string | number | null; note?: string };
const metricKeys: MetricKey[] = ["revenue", "capital_expenditure", "research_and_development"];

// One measure per chart, drawn from zero. A missing period stays an empty slot, never a small bar.
export function BarSeries({ title, caption, points }: { title: string; caption: string; points: Point[] }) {
  const values = points.map((point) => point.value == null ? null : Number(point.value));
  const max = Math.max(...values.map((value) => value ?? 0), 0);
  // Scale labels get their own space on the left so bars never cover them.
  const left = 96, slot = 514 / Math.max(points.length, 1);
  const width = Math.min(slot * 0.68, 46);
  const every = Math.ceil(points.length / 4);
  const last = values.reduce<number>((latest, value, index) => value === null ? latest : index, -1);
  if (last < 0 || max <= 0) return <figure className="pr-bars"><figcaption><strong>{title}</strong><span>{caption}</span></figcaption><p>No comparable values in this release.</p></figure>;
  return <figure className="pr-bars">
    <figcaption><strong>{title}</strong><span>{caption}</span></figcaption>
    <svg viewBox="0 0 620 230" role="img" aria-label={`${title}. ${caption}. Latest value ${compactUsd(values[last])}, ${points[last].label}.`}>
      {[0.5, 1].map((part) => <g key={part}><line x1={left} x2="610" y1={190 - part * 150} y2={190 - part * 150} /><text x="0" y={196 - part * 150}>{compactUsd(max * part)}</text></g>)}
      <line className="base" x1={left} x2="610" y1="190" y2="190" />
      {points.map((point, index) => {
        const value = values[index], x = left + slot * index + slot / 2;
        const showLabel = index === points.length - 1 || (index % every === 0 && points.length - 1 - index >= every);
        return <g key={point.label}>
          {value === null ? <text className="gap" x={x} y="184">–</text> : <path className={index === last ? "latest" : undefined} d={bar(x - width / 2, 190 - Math.max(value, 0) / max * 150, width)}><title>{`${point.label}: ${compactUsd(value)}${point.note ? ` · ${point.note}` : ""}`}</title></path>}
          {showLabel ? <text className="tick" x={x} y="212">{point.label}</text> : null}
        </g>;
      })}
    </svg>
    <details><summary>Show values</summary><div className="pr-table-scroll" tabIndex={0} role="region" aria-label={`${title} values`}><table><thead><tr><th scope="col">Period</th><th scope="col">Amount</th><th scope="col">Detail</th></tr></thead><tbody>{points.map((point) => <tr key={point.label}><th scope="row">{point.label}</th><td>{compactUsd(point.value)}</td><td>{point.note ?? (point.value == null ? "Not separately reported" : "")}</td></tr>)}</tbody></table></div></details>
  </figure>;
}
function bar(x: number, y: number, width: number) {
  const radius = Math.min(4, 190 - y);
  return `M${x},190V${y + radius}q0,${-radius} ${radius},${-radius}H${x + width - radius}q${radius},0 ${radius},${radius}V190Z`;
}

export function CycleTiles({ cycle }: { cycle: LatestCycle }) {
  const { latestCycle } = cycle;
  return <div className="pr-snapshot pr-three">{(["capital_expenditure", "revenue", "research_and_development"] as const).map((key) => {
    const metric = latestCycle.metrics[key];
    return <article key={key}><span>{metricNames[key]}, last 12 months</span><strong>{compactUsd(metric.total)}</strong><small><b>{changePercent(metric.percent)}</b> from a year earlier · same {metric.matchedCompanyCount} of {latestCycle.trackedCompanyCount} companies</small></article>;
  })}</div>;
}

export function CycleGaps({ cycle }: { cycle: LatestCycle }) {
  const { latestCycle } = cycle;
  return <details className="pr-note"><summary>Which companies are left out, and why</summary><ul>{metricKeys.map((key) => <li key={key}><b>{metricNames[key]}:</b> {latestCycle.metrics[key].missing.map((item) => `${item.displayName} (${reasonText(item.reason).toLowerCase()})`).join("; ") || "none"}</li>)}</ul><p>This view uses the latest quarter reached by at least {latestCycle.minimumCoverage * 100}% of tracked companies. Company fiscal years differ, so each 12-month total ends in that company&apos;s own period within {latestCycle.window}.</p></details>;
}

export function CycleLeaders({ cycle }: { cycle: LatestCycle }) {
  const { latestCycle } = cycle;
  const rows = latestCycle.metrics.capital_expenditure.companies.filter((company) => company.value).sort((a, b) => Number(b.value) - Number(a.value)).slice(0, 6);
  return <div className="pr-table-scroll" tabIndex={0} role="region" aria-label="Largest capital spending"><table className="pr-comparison-table pr-compact"><thead><tr><th scope="col">Company</th><th scope="col">Capital spending, 12 months</th><th scope="col">Change from a year earlier</th><th scope="col">Period end</th></tr></thead><tbody>{rows.map((company) => <tr key={company.entityKey}><th scope="row"><Link href={companyHref(company.entityKey) as Route}>{company.displayName}</Link></th><td>{compactUsd(company.value)}</td><td>{changePercent(company.percent)}</td><td>{company.anchorPeriodEnd}</td></tr>)}</tbody></table></div>;
}

export function CycleCharts({ cycle, only }: { cycle: LatestCycle; only?: MetricKey }) {
  const { latestCycle } = cycle;
  return <div className={only ? "pr-chart-one" : "pr-chart-grid"}>{metricKeys.filter((key) => !only || key === only).map((key) => {
    const metric = latestCycle.metrics[key];
    return <BarSeries key={key} title={metricNames[key]} caption={`Rolling 12-month total · the same ${metric.panelCompanyKeys.length} companies throughout`} points={metric.series.map((point) => ({ label: `${point.quarter.slice(5)} ${point.quarter.slice(0, 4)}`, value: point.total, note: `${point.companyCount} companies` }))} />;
  })}</div>;
}

const growthRows = [["annualYoY", "Fiscal year, from a year earlier"], ["quarterYoY", "Single quarter, from a year earlier"], ["ytdYoY", "Year to date, from a year earlier"], ["quarterQoQ", "Quarter, from the quarter before"]] as const;
function GrowthCell({ growth }: { growth: Growth }) {
  return growth.status === "available" ? <td><strong>{changePercent(growth.percent)}</strong><small>{compactUsd(growth.currentValue)} vs {compactUsd(growth.priorValue)}<br />{growth.priorPeriodEnd} → {growth.currentPeriodEnd}</small></td> : <td className="pr-missing">Unavailable<small>{reasonText(growth.reason)}</small></td>;
}
export function GrowthTable({ company }: { company: CompanyGrowth }) {
  return <><div className="pr-table-scroll" tabIndex={0} role="region" aria-label={`${company.displayName} growth`}><table className="pr-comparison-table"><thead><tr><th scope="col">Comparison</th>{metricKeys.map((key) => <th scope="col" key={key}>{metricNames[key]}</th>)}</tr></thead><tbody>{growthRows.map(([key, label]) => <tr key={key}><th scope="row">{label}</th>{metricKeys.map((metric) => <GrowthCell key={metric} growth={company.metrics[metric][key]} />)}</tr>)}</tbody></table></div><p className="pr-small">Only matching period types are compared. Quarter-to-quarter changes appear only when both quarters were reported on their own.</p></>;
}

export function CiteRelease({ releaseId, manifestHash, path }: { releaseId: string; manifestHash: string; path: string }) {
  const citation = `AI Economy Ledger, ${releaseNumber(releaseId)} (${releaseId}), https://aieconomyledger.com${path}. Release fingerprint ${manifestHash.slice(0, 16)}.`;
  return <aside className="pr-cite" aria-label="Cite this release"><div><strong>Cite this page</strong><p>{citation}</p></div><CopyButton label="Copy citation" text={citation} /><CopyButton label="Copy link" /></aside>;
}

function ChangeTable({ rows, caption }: { rows: ChangeRow[]; caption: string }) {
  if (!rows.length) return <p className="pr-small">None in this release.</p>;
  const showPrevious = rows.some((row) => row.previousValue);
  return <div className="pr-table-scroll" tabIndex={0} role="region" aria-label={caption}><table className="pr-comparison-table"><thead><tr><th scope="col">Company</th><th scope="col">Metric</th><th scope="col">Period</th>{showPrevious ? <th scope="col">Before</th> : null}<th scope="col">Amount</th><th scope="col">Filed</th></tr></thead><tbody>{rows.map((row) => <tr key={row.observationId}><th scope="row"><Link href={companyHref(row.entityKey) as Route}>{row.displayName}</Link></th><td>{metricNames[row.metricKey]}</td><td>{periodNames[row.periodClass]}<small>FY{row.fiscalYear} {row.fiscalPeriod} · ends {row.periodEnd}</small></td>{showPrevious ? <td>{compactUsd(row.previousValue)}</td> : null}<td>{compactUsd(row.value)}</td><td><a href={row.sourceUrl} rel="noreferrer">{row.form}</a><small>{row.filingDate}</small></td></tr>)}</tbody></table></div>;
}
export function changeHeadline(change: ReleaseChange) {
  const companies = new Set(change.added.map((row) => row.entityKey)).size;
  const { added, removed, valueChanged } = change.counts;
  return `${added} figures added from ${companies} ${companies === 1 ? "company" : "companies"}, ${removed} removed, ${valueChanged} ${valueChanged === 1 ? "amount" : "amounts"} changed.`;
}
export function ReleaseChanges({ change, releaseId, predecessorId }: { change: ReleaseChange; releaseId: string; predecessorId: string }) {
  const { counts } = change;
  return <>
    <div className="pr-snapshot"><article><span>Added</span><strong>{counts.added}</strong><small>New company figures</small></article><article><span>Removed</span><strong>{counts.removed}</strong><small>No longer in the five-year window or release</small></article><article><span>Amounts changed</span><strong>{counts.valueChanged}</strong><small>Same period, different value</small></article><article><span>Source details refreshed</span><strong>{counts.evidenceOnlyChanged}</strong><small>Amount unchanged</small></article></div>
    <p className="pr-small">{releaseNumber(releaseId)} has {counts.currentTotal.toLocaleString("en-US")} figures, compared with {counts.previousTotal.toLocaleString("en-US")} in {releaseNumber(predecessorId)}. {change.companiesAdded.length || change.companiesRemoved.length ? `${change.companiesAdded.length} companies joined and ${change.companiesRemoved.length} left.` : "The company list did not change."}</p>
    <h3>Amounts that changed</h3><ChangeTable rows={change.valueChanged} caption="Changed amounts" />
    <h3>Figures added</h3><ChangeTable rows={change.added} caption="Added figures" />
    <h3>Figures removed</h3><ChangeTable rows={change.removed} caption="Removed figures" />
    {change.attributeChanged.length ? <><h3>Labels or definitions changed</h3><ChangeTable rows={change.attributeChanged} caption="Changed labels" /></> : null}
    <h3>Correction events</h3>{change.corrections ? <><p className="pr-small">{change.corrections.length} events in the release correction feed. Withdrawals can also appear in the removed figures above.</p><ul>{change.corrections.map(event => <li key={event.correctionId}>{event.eventType.replaceAll("_", " ")} · {event.effectiveAt.slice(0, 10)} · {event.publicExplanation}</li>)}</ul></> : <p className="pr-small">No correction comparison was supplied. See the exact release correction feed.</p>}
  </>;
}

export function ExplorerView({ result, releaseId }: { result: ExplorerResult; releaseId: string }) {
  const { filters, options, matched, total, page, pageCount, rows } = result;
  const base = `/api/data/releases/${encodeURIComponent(releaseId)}/records?lane=latest_source_attributed`;
  const select = (name: "company" | "metric" | "period" | "year", label: string, all: string, items: Array<[string, string]>) => <label>{label}<select name={name} defaultValue={filters[name]}><option value="">{all}</option>{items.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>;
  const active = Boolean(filters.q || filters.company || filters.metric || filters.period || filters.year);
  return <section className="panel observation-ledger" aria-labelledby="explorer-heading">
    <div className="panel-heading"><div><p className="panel-label">{releaseNumber(releaseId)}</p><h2 id="explorer-heading">Find a reported figure</h2></div><span className="availability-state state-limited">{matched.toLocaleString("en-US")} of {total.toLocaleString("en-US")}</span></div>
    <form className="explorer-filters" action="/observations">
      <label className="wide">Search<input name="q" type="search" defaultValue={filters.q} placeholder="nvidia revenue Q3" /></label>
      {select("company", "Company", "All companies", options.companies.map((item) => [item.entityKey, item.displayName]))}
      {select("metric", "Metric", "All metrics", options.metrics.map((item) => [item, metricNames[item as MetricKey]]))}
      {select("period", "Period type", "All period types", options.periods.map((item) => [item, periodNames[item]]))}
      {select("year", "Fiscal year", "All years", options.years.map((item) => [`${item}`, `FY${item}`]))}
      <div className="explorer-actions"><button type="submit">Apply filters</button>{active ? <Link href="/observations">Clear</Link> : null}</div>
    </form>
    {result.ignored.length ? <p role="status" className="explorer-warning">Ignored an unrecognised {result.ignored.join(" and ")} filter from the link.</p> : null}
    <p className="analytics-explainer">These results: <a href={explorerHref("/api/data/observations", filters, { format: "csv", releaseId })}>CSV</a> · <a href={explorerHref("/api/data/observations", filters, { format: "json", releaseId })}>JSON</a> &nbsp;|&nbsp; Full release: <a href={`${base}&format=csv`}>CSV</a> · <a href={`${base}&format=json`}>JSON</a> · <CopyButton label="Copy link to this view" /></p>
    {rows.length ? <div className="table-scroll" tabIndex={0} role="region" aria-label="Matching figures"><table><thead><tr><th scope="col">Company</th><th scope="col">Metric</th><th scope="col">Amount</th><th scope="col">Fiscal period</th><th scope="col">Official filing</th><th scope="col">Check level</th></tr></thead><tbody>{rows.map((row) => <tr key={`${row.accession}:${row.entityKey}:${row.metricKey}:${row.periodStart}:${row.periodEnd}`}><td><Link href={companyHref(row.entityKey) as Route}>{row.displayName}</Link></td><td>{metricNames[row.metricKey]}<br /><small>Company-wide</small></td><td><strong>{compactUsd(row.value)}</strong><br /><small>${Number(row.value).toLocaleString("en-US")}</small></td><td>{periodNames[row.periodClass]} · FY{row.fiscalYear} {row.fiscalPeriod}<br /><small>{row.periodStart} to {row.periodEnd}</small></td><td><a className="source-link" href={row.sourceUrl} rel="noreferrer">SEC {row.form}</a><br /><small>Filed {row.filingDate}</small></td><td>{row.trustState === "system_validated" ? "Checked by software" : row.trustState.replaceAll("_", " ")}</td></tr>)}</tbody></table></div> : <p className="empty-observation-state">No published figures match these filters. That means no match in this release, not a value of zero.</p>}
    {matched ? <nav className="observation-pagination" aria-label="Result pages"><span>Page {page} of {pageCount}</span>{page > 1 ? <Link rel="prev" href={explorerHref("/observations", filters, { page: `${page - 1}` }) as Route}>Previous</Link> : null}{page < pageCount ? <Link rel="next" href={explorerHref("/observations", filters, { page: `${page + 1}` }) as Route}>Next</Link> : null}</nav> : null}
  </section>;
}

const measurements: Record<string, string> = {
  cash_purchases_of_property: "Cash spent on property and equipment", capex_including_finance_leases: "Capital spending including finance leases", capex_including_finance_lease_principal: "Capital spending including finance-lease principal",
  cash_capex_net_of_proceeds: "Cash capital spending, net of incentives and sales", net_cash_outlay_for_capex: "Company-defined net cash outlay", finance_leases: "New finance leases", leases_not_yet_started: "Leases signed but not started"
};
function claimAmount(claim: DisclosureClaim) {
  const prefix = claim.approximate ? "About " : "";
  if (claim.value) return `${prefix}${compactUsd(claim.value)}`;
  if (claim.low && claim.high) return `${prefix}${compactUsd(claim.low)} to ${compactUsd(claim.high)}`;
  return claim.low ? `More than ${compactUsd(claim.low)}` : "No amount given";
}
function ClaimCell({ claims, data }: { claims: DisclosureClaim[]; data: DisclosurePackage }) {
  return <td>{claims.map((claim) => { const source = data.sources[claim.sourceKey]; return <div className="pr-claim" key={claim.claimId}><strong>{claimAmount(claim)}</strong><small>{measurements[claim.measurement] ?? claim.measurement}{claim.horizon ? ` · ${claim.horizon}` : ""}</small>{claim.note ? <small>{claim.note}</small> : null}<small><a href={source.url} rel="noreferrer">{source.title}</a> · {claim.locator} · {source.publishedDate}</small></div>; })}</td>;
}
export function SpendingDisclosures({ data, entityKey }: { data: DisclosurePackage; entityKey?: string }) {
  const companies = [...new Map(data.claims.map((claim) => [claim.entityKey, claim.displayName]))].filter(([key]) => !entityKey || key === entityKey);
  const types = [["reported_actual", "Reported"], ["management_guidance", "Company guidance"], ["lease_commitment_not_started", "Leases not started"]] as const;
  return <>
    {data.reviewState !== "human_reviewed" ? <p className="pr-draft" role="note"><strong>Draft, not published.</strong> A person has not finished checking these figures.</p> : null}
    {companies.map(([key, name]) => { const own = data.claims.filter((claim) => claim.entityKey === key); const cycles = (["latest", "prior"] as const).map((cycle) => own.find((claim) => claim.cycle === cycle)!); return <article className="pr-disclosure" key={key}>
      {entityKey ? null : <h3>{name}</h3>}
      <div className="pr-table-scroll" tabIndex={0} role="region" aria-label={`${name} spending disclosures`}><table className="pr-comparison-table"><thead><tr><th scope="col">Disclosure</th>{cycles.map((claim) => <th scope="col" key={claim.cycle}>{claim.fiscalLabel}<small>ended {claim.periodEnd}</small></th>)}</tr></thead><tbody>{types.map(([type, label]) => <tr key={type}><th scope="row">{label}</th>{cycles.map(({ cycle }) => <ClaimCell key={cycle} data={data} claims={own.filter((claim) => claim.claimType === type && claim.cycle === cycle)} />)}</tr>)}<tr><th scope="row">AI-only amount</th><td colSpan={2}>None found in the {data.quantifiedAiShare.find((item) => item.entityKey === key)?.reviewedSourceKeys.length} company documents reviewed.</td></tr></tbody></table></div>
    </article>; })}
    <p className="pr-small">Each company defines capital spending differently, so do not rank or add the amounts across companies. Leases not started are future commitments, not spending. Sources checked through {data.extractedAt}.</p>
  </>;
}
