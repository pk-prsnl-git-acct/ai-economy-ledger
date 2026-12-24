import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";

import { ProductCompanyEvidence } from "@/components/product-company-evidence";
import { ProductCompanyComparison } from "@/components/product-reset-client";
import { BarSeries, changeHeadline, CiteRelease, CycleCharts, CycleGaps, CycleLeaders, CycleTiles, GrowthTable, SpendingDisclosures } from "@/components/insights";
import type { CompanyGrowth, DisclosurePackage, LatestCycle, ReleaseChange } from "@/src/server/release-insights/reader";
import type { ProductCompany, ProductLayer, ProductMetric, ProductRanking, ProductResetAnalytics } from "@/src/server/product-reset/analytics";
import type { Tranche4PreviewModel } from "@/src/server/tranche4/preview-model";
import type { ExplorerRow } from "@/src/server/release-insights/explorer";
import { companyHref } from "@/src/ui/company-slugs";
import { changePercent, layerName, metricNames, reasonText, releaseNumber } from "@/src/ui/product-format";

const metricOrder = ["revenue", "capital_expenditure", "research_and_development"] as const;
export type InsightProps = { cycle?: LatestCycle | null; change?: ReleaseChange | null; growth?: CompanyGrowth[] | null; disclosures?: DisclosurePackage | null };

function money(metric: ProductMetric | undefined) {
  if (!metric || metric.status === "unavailable" || metric.value == null) return "Unavailable";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(Number(metric.value));
}
function pct(metric: ProductMetric | undefined) { return !metric || metric.status === "unavailable" || metric.percent == null ? "Unavailable" : `${metric.percent.toFixed(1)}%`; }

function Hero({ eyebrow, title, accent, copy, children, compact = false }: { eyebrow: string; title: string; accent: string; copy: string; children?: ReactNode; compact?: boolean }) {
  return <section className={`pr-hero ${compact ? "pr-hero-compact" : ""}`}><div className="pr-node" /><p className="pr-eyebrow">{eyebrow}</p><h1>{title} <em>{accent}</em></h1><p className="pr-lede">{copy}</p>{children}</section>;
}
function CommonStatus({ analytics }: { analytics: ProductResetAnalytics }) {
  const p = analytics.commonPeriod;
  const limiting = analytics.companies.filter((company) => company.latestReported.reportingQuarter === p.commonComparisonQuarter).map((company) => `${company.displayName} (${company.latestReported.periodEnd})`);
  return <section className="pr-status" aria-label="Common-period data status"><div><strong>{p.commonComparisonQuarter} common comparison window</strong><span>Fiscal periods through {p.dataThrough}</span>{analytics.release ? <span>Release effective {analytics.release.effectiveAt.slice(0, 10)} · {analytics.release.releaseId}</span> : null}</div><div><b>{p.reconciledCompanyCount} / {p.totalTrackedCompanyCount}</b><span>companies reconciled</span></div><div><b>{p.newerPartialQuarterCompanyCount} / {p.totalTrackedCompanyCount}</b><span>newer-quarter updates received</span></div>{p.newerPartialQuarterCompanyCount > 0 && limiting.length ? <p className="pr-status-note">The shared window is limited by the latest eligible observations for {limiting.join(", ")}. Newer company reports remain visible on their profiles.</p> : null}</section>;
}
function aggregate(analytics: ProductResetAnalytics, key: keyof ProductCompany["metrics"]) {
  const valid = analytics.companies.map((company) => company.metrics[key]).filter((metric) => metric.status !== "unavailable" && metric.value);
  return { value: valid.reduce((sum, metric) => sum + Number(metric.value), 0), valid: valid.length };
}
function Snapshot({ analytics }: { analytics: ProductResetAnalytics }) {
  const revenue = aggregate(analytics, "ttmRevenue"); const capex = aggregate(analytics, "ttmCapex"); const rd = aggregate(analytics, "ttmResearchAndDevelopment");
  const both = analytics.companies.filter((company) => company.metrics.ttmRevenue.value && company.metrics.ttmCapex.value);
  const intensity = both.reduce((sum, company) => sum + Number(company.metrics.ttmCapex.value), 0) / Math.max(both.reduce((sum, company) => sum + Number(company.metrics.ttmRevenue.value), 0), 1) * 100;
  const compact = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 }).format(value);
  return <div className="pr-snapshot"><article><span>Tracked TTM Revenue</span><strong>{compact(revenue.value)}</strong><small>{revenue.valid}/{analytics.companies.length} comparable</small></article><article><span>Tracked TTM Capex</span><strong>{compact(capex.value)}</strong><small>{capex.valid}/{analytics.companies.length} comparable · company-wide</small></article><article><span>Tracked TTM R&D</span><strong>{compact(rd.value)}</strong><small>{rd.valid}/{analytics.companies.length} comparable</small></article><article><span>Cohort Capex intensity</span><strong>{intensity.toFixed(1)}%</strong><small>{both.length} companies with both figures; not AI spending</small></article></div>;
}
function Section({ index, eyebrow, title, copy, children, dark = false }: { index: string; eyebrow: string; title: string; copy: string; children: ReactNode; dark?: boolean }) {
  return <section className={`pr-section ${dark ? "pr-dark" : ""}`}><header><p className="pr-eyebrow">{index} / {eyebrow}</p><div><h2>{title}</h2><p>{copy}</p></div></header>{children}</section>;
}
function RankingCard({ title, copy, values, format = "money" }: { title: string; copy: string; values: ProductRanking[]; format?: "money" | "percent" }) {
  const top = values.slice(0, 6); const max = Math.max(...top.map((item) => Number(item.value ?? item.percent ?? 0)), 1);
  return <article className="pr-ranking"><p className="pr-eyebrow">{copy}</p><h3>{title}</h3>{top.map((item) => { const numeric = Number(item.value ?? item.percent ?? 0); return <div className="pr-rank-row" key={item.entityKey}><span>{String(item.rank).padStart(2, "0")}</span><Link href={companyHref(item.entityKey) as Route}>{item.displayName}</Link><i><b style={{ width: `${Math.max(numeric, 0) / max * 100}%` }} /></i><strong>{format === "percent" ? `${item.percent?.toFixed(1)}%` : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(Number(item.value))}</strong></div>;})}</article>;
}
function LayerCard({ layer }: { layer: ProductLayer }) {
  return <article className={`pr-layer ${layer.layerKey}`}><p className="pr-eyebrow">{layer.layerKey.replace("layer_", "Layer ")} / {layer.label}</p><h3>{layer.trackedCompanyCount} companies</h3><div className="pr-layer-metrics"><div><span>TTM Revenue</span><strong>{money(layer.ttmRevenue)}</strong></div><div><span>TTM Capex</span><strong>{money(layer.ttmCapex)}</strong></div><div><span>TTM R&D</span><strong>{money(layer.ttmResearchAndDevelopment)}</strong></div><div><span>Capex intensity</span><strong>{pct(layer.ttmCapexIntensity)}</strong></div></div><p>{layer.constituents.map((item) => item.displayName).join(" · ")}</p><small>Company-wide financials; {layer.ttmCapex.validCompanyCount}/{layer.trackedCompanyCount} valid for Capex and {layer.ttmResearchAndDevelopment.validCompanyCount}/{layer.trackedCompanyCount} for R&D.</small></article>;
}
function LatestPulse({ analytics }: { analytics: ProductResetAnalytics }) {
  const revenueRanks = new Map(analytics.rankings.ttmRevenue.map((item) => [item.entityKey, item.rank])); const growthRanks = new Map(analytics.rankings.revenueYoyGrowth.map((item) => [item.entityKey, item.rank]));
  return <div className="pr-pulse">{analytics.companies.slice().sort((a, b) => b.latestReported.periodEnd.localeCompare(a.latestReported.periodEnd)).slice(0, 8).map((company) => <article key={company.entityKey}><span>{company.latestReported.reportingQuarter}</span><div><h3>{company.displayName}</h3><p><b>{company.latestReported.newerThanCommonWindow ? "Newer period available" : "Common baseline current"}</b><b>#{revenueRanks.get(company.entityKey)} TTM revenue</b><b>#{growthRanks.get(company.entityKey)} revenue growth</b>{company.latestReported.newerThanCommonWindow ? <b>Not yet cohort baseline</b> : null}</p></div><Link href={companyHref(company.entityKey) as Route}>Company →</Link></article>)}</div>;
}

function StackCoverage({ analytics }: { analytics: ProductResetAnalytics }) {
  return <div className="pr-table-scroll" tabIndex={0} role="region" aria-label="AI Stack coverage"><table className="pr-comparison-table"><thead><tr><th scope="col">Layer</th><th scope="col">Companies</th><th scope="col">Capital spending</th><th scope="col">Missing from that total</th></tr></thead><tbody>{analytics.layerRollups.map((layer) => {
    const missing = layer.constituents.filter((item) => !analytics.companies.find((company) => company.entityKey === item.entityKey)?.metrics.ttmCapex.value);
    return <tr key={layer.layerKey}><th scope="row">{layer.label}</th><td>{layer.trackedCompanyCount}</td><td>{money(layer.ttmCapex)}</td><td>{missing.map((item) => item.displayName).join(", ") || "None"}</td></tr>;
  })}<tr><th scope="row">Users & economic outcomes</th><td colSpan={3}>Not covered. No supported data in this release.</td></tr></tbody></table></div>;
}
export function ProductOverview({ analytics, cycle, change, disclosures }: { analytics: ProductResetAnalytics } & InsightProps) {
  return <><Hero compact eyebrow="AI economy intelligence" title="What changed in AI spending, and" accent="what filings support." copy={`Capital spending, revenue and R&D for ${analytics.companies.length} public companies, each figure linked to its official filing.`}><div className="pr-hero-actions"><Link href="/companies">Compare companies</Link><Link href="/observations">Find a figure</Link></div></Hero>
    <Section index="01" eyebrow="This cycle" title={cycle ? "Spending against a year ago." : "The tracked companies, on one clock."} copy={cycle ? `Totals for the last 12 months through ${cycle.latestCycle.window}. These are company-wide amounts, not AI-only spending.` : "These totals end at the latest quarter reached by every tracked company."}>{cycle ? <><CycleTiles cycle={cycle} /><CycleLeaders cycle={cycle} /><CycleGaps cycle={cycle} /></> : <Snapshot analytics={analytics} />}{change ? <p className="pr-change-line"><strong>In this release:</strong> {changeHeadline(change)} <Link href={"/changes" as Route}>See every change →</Link></p> : null}</Section>
    <Section index="02" eyebrow="Main trend" title="Capital spending over time." copy="Total capital spending. Companies do not report how much of it is for AI in a comparable way.">{cycle ? <CycleCharts cycle={cycle} only="capital_expenditure" /> : <AnnualCharts analytics={analytics} only="capital_expenditure" />}</Section>
    <Section index="03" eyebrow="AI Stack economics" title="Where the companies sit." copy={`Each company counts once. Totals are company-wide financials, not AI-segment totals, and use the ${analytics.commonPeriod.commonComparisonQuarter} window that all ${analytics.companies.length} companies have reached.`}><StackCoverage analytics={analytics} /></Section>
    <section className="pr-paths"><div><p className="pr-eyebrow">Continue</p><h2>Go deeper.</h2></div>{disclosures ? <Link href={"/spending" as Route}>What five big spenders disclosed →</Link> : <Link href="/market">See the trends →</Link>}<Link href="/ai-stack">Explore the AI Stack →</Link><Link href="/data">Open the data →</Link></section>
    {analytics.release ? <CiteRelease releaseId={analytics.release.releaseId} manifestHash={analytics.release.manifestHash} path="/" /> : null}</>;
}
export function ProductAiStack({ analytics }: { analytics: ProductResetAnalytics }) {
  const maxCapex = Math.max(...analytics.layerRollups.map((item) => Number(item.ttmCapex.value ?? 0)), 1);
  return <><Hero eyebrow="AI Stack economics" title="See where the" accent="economic weight sits." copy="Primary roles organize company-wide financial scale without double counting secondary positions across the stack." /><CommonStatus analytics={analytics} /><Section index="01" eyebrow="Layer economics" title="Four layers, one contribution per company." copy="Revenue, Capex and R&D are company-wide figures for tracked constituents, not AI-segment revenue or market totals."><div className="pr-layer-grid">{analytics.layerRollups.map((layer) => <LayerCard layer={layer} key={layer.layerKey} />)}</div></Section><Section index="02" eyebrow="Capital concentration" title="Where company-wide capital spending sits." copy="Compare valid company-wide TTM Capex by primary layer; disclosed coverage accompanies every rollup." dark><div className="pr-layer-bars">{analytics.layerRollups.map((layer) => <div key={layer.layerKey}><span>{layer.label}</span>{layer.ttmCapex.value ? <i><b style={{ width: `${Number(layer.ttmCapex.value) / maxCapex * 100}%` }} /></i> : <em>No comparable figure</em>}<strong>{money(layer.ttmCapex)}<small>{layer.ttmCapex.validCompanyCount} of {layer.trackedCompanyCount}</small></strong></div>)}</div></Section><Section index="03" eyebrow="Cross-stack reality" title="Primary role gives structure. Secondary roles show overlap." copy="Secondary roles provide context but never duplicate company-wide financials."><div className="pr-role-grid">{analytics.companies.filter((company) => company.secondaryRoles.length).map((company) => <article key={company.entityKey}><p className="pr-eyebrow">{company.displayName}</p><h3>Primary · {layerName(company.primaryLayer)}</h3><p>Secondary · {company.secondaryRoles.map(layerName).join(" · ")}</p></article>)}</div></Section><div className="pr-layer-five"><span>Layer 5</span><strong>Users & economic outcomes</strong><p>Kept distinct from company-financial rollups; no fabricated totals.</p></div></>;
}
// Uses only companies with a value in every year shown, so a new company never looks like growth.
function AnnualCharts({ analytics, only }: { analytics: ProductResetAnalytics; only?: typeof metricOrder[number] }) {
  return <div className={only ? "pr-chart-one" : "pr-chart-grid"}>{metricOrder.filter((key) => !only || key === only).map((key) => {
    const counts = new Map<string, number>();
    for (const company of analytics.companies) for (const entry of company.annualHistory[key] ?? []) counts.set(entry.fiscalYear, (counts.get(entry.fiscalYear) ?? 0) + 1);
    const years = [...counts].filter(([, count]) => count >= analytics.companies.length / 2).map(([year]) => year).sort().slice(-5);
    const panel = analytics.companies.filter((company) => years.every((year) => company.annualHistory[key]?.some((entry) => entry.fiscalYear === year)));
    return <BarSeries key={key} title={metricNames[key]} caption={`Completed fiscal years · the same ${panel.length} of ${analytics.companies.length} companies throughout`} points={years.map((year) => ({ label: `FY${year}`, value: panel.length ? panel.reduce((sum, company) => sum + Number(company.annualHistory[key].find((entry) => entry.fiscalYear === year)!.value), 0) : null, note: `${panel.length} companies` }))} />;
  })}</div>;
}
function ViewTabs({ label, base, name, active, items }: { label: string; base: string; name: string; active: string; items: ReadonlyArray<readonly [string, string]> }) {
  return <nav className="pr-view-tabs" aria-label={label}>{items.map(([value, text]) => <Link key={value} href={`${base}?${name}=${value}` as Route} scroll={false} aria-current={active === value ? "true" : undefined}>{text}</Link>)}</nav>;
}
export function ProductTrends({ analytics, cycle, view, interimRows, selectedCompany }: { analytics: ProductResetAnalytics; view?: string; interimRows?: ExplorerRow[]; selectedCompany?: string } & InsightProps) {
  const interim = view === "quarter" || view === "ytd";
  const active = interim ? view : cycle && view !== "annual" ? "rolling" : "annual";
  const company = analytics.companies.find(item => item.entityKey === selectedCompany) ?? analytics.companies[0];
  return <><Hero compact eyebrow="Trends" title="See how the buildout is" accent="changing." copy="Revenue, capital spending and R&D, each on its own scale." /><Section index="01" eyebrow="Over time" title="Three questions, three charts." copy="Capital spending is company-wide, not AI-specific spending."><ViewTabs label="Choose a time view" base="/market" name="view" active={active} items={[...(cycle ? [["rolling", "Rolling 12 months"] as const] : []), ["annual", "Fiscal years"], ...(interimRows ? [["quarter", "Single quarters"] as const, ["ytd", "Year to date"] as const] : [])]} />{interim && interimRows ? <><form action="/market" className="explorer-filters"><input type="hidden" name="view" value={active} /><label>Company<select name="company" defaultValue={company.entityKey}>{analytics.companies.map(item => <option key={item.entityKey} value={item.entityKey}>{item.displayName}</option>)}</select></label><button type="submit">Show company</button></form><h3>{company.displayName}</h3><CompanyCharts company={company} interimHistory={interimRows.filter(row => row.entityKey === company.entityKey)} period={active} /></> : active === "rolling" && cycle ? <><CycleCharts cycle={cycle} /><CycleGaps cycle={cycle} /></> : <AnnualCharts analytics={analytics} />}</Section><CommonStatus analytics={analytics} /><Section index="02" eyebrow="Relative to size" title="Big spenders are not always the heaviest." copy={`Spending as a share of revenue, using the ${analytics.commonPeriod.commonComparisonQuarter} window shared by every company.`}><div className="pr-rank-grid"><RankingCard title="Capital spending / revenue" copy="Capex intensity" values={analytics.rankings.ttmCapexIntensity} format="percent" /><RankingCard title="R&D / revenue" copy="R&D intensity" values={analytics.rankings.ttmResearchAndDevelopmentIntensity} format="percent" /></div></Section><Section index="03" eyebrow="Recent reports" title="Newest company periods." copy={`${analytics.commonPeriod.newerPartialQuarterCompanyCount} companies have a newer report than the shared window. Ranks below use the shared window.`}><LatestPulse analytics={analytics} /></Section></>;
}
export function ProductCompanies({ analytics, growth }: { analytics: ProductResetAnalytics } & InsightProps) {
  return <><Hero eyebrow="Companies" title="Compare the cohort before you" accent="drill down." copy="Choose up to four companies across scale, growth, investment and research. Unavailable values stay explicit." /><CommonStatus analytics={analytics} /><Section index="01" eyebrow="Comparison workspace" title="Put like-for-like TTM metrics side by side." copy="All values use each company's latest valid fiscal endpoint within the same common reporting window."><ProductCompanyComparison companies={analytics.companies} growth={growth ?? null} /></Section><Section index="02" eyebrow="Company list" title="A compact route into every company." copy="Sort order follows TTM Revenue rank; profile pages hold the deeper trajectory and evidence."><div className="pr-company-list">{analytics.rankings.ttmRevenue.map((ranked) => { const company = analytics.companies.find((item) => item.entityKey === ranked.entityKey)!; return <Link href={companyHref(company.entityKey) as Route} key={company.entityKey}><span>#{ranked.rank}</span><strong>{company.displayName}</strong><small>{layerName(company.primaryLayer)}</small><b>{money(company.metrics.ttmRevenue)}</b><em>Open →</em></Link>;})}</div></Section></>;
}
const interimViews = [["annual", "Fiscal years"], ["quarter", "Single quarters"], ["ytd", "Year to date"]] as const;
type InterimChartRow = { metricKey: string; periodClass: string; fiscalPeriod: string; fiscalYear: string | number; periodEnd: string; value: string };
function CompanyCharts({ company, interimHistory, period }: { company: ProductCompany; interimHistory: InterimChartRow[]; period: string }) {
  return <div className="pr-chart-grid">{metricOrder.map((key) => {
    if (period === "annual") return <BarSeries key={key} title={metricNames[key]} caption="Completed fiscal years" points={(company.annualHistory[key] ?? []).map((entry) => ({ label: `FY${entry.fiscalYear}`, value: entry.value, note: `Ended ${entry.periodEnd}` }))} />;
    const wanted = period === "quarter" ? "quarter" : "ytd_interim";
    const rows = interimHistory.filter((row) => row.metricKey === key && row.periodClass === wanted && /^Q[1-4]$/.test(row.fiscalPeriod)).sort((a, b) => a.periodEnd.localeCompare(b.periodEnd));
    const slot = (row: InterimChartRow) => Number(row.fiscalYear) * 4 + Number(row.fiscalPeriod.at(-1)) - 1;
    const latest = rows.length ? slot(rows.at(-1)!) : 0;
    const earliest = rows.length ? Math.max(slot(rows[0]), latest - 11) : 1;
    const points = Array.from({ length: Math.max(0, latest - earliest + 1) }, (_, offset) => {
      const position = earliest + offset, row = rows.find(item => slot(item) === position);
      return { label: `Q${position % 4 + 1} FY${Math.floor(position / 4)}`, value: row?.value ?? null, note: row ? `Ended ${row.periodEnd}` : "Not separately reported" };
    });
    return <BarSeries key={key} title={metricNames[key]} caption={period === "quarter" ? "Separately reported quarters; unavailable quarters stay empty" : "Totals build up within each fiscal year, then restart"} points={points} />;
  })}</div>;
}
function InputTrace({ cycle, entityKey, observations }: { cycle: LatestCycle; entityKey: string; observations: Tranche4PreviewModel["observations"] }) {
  return <div className="pr-trace">{metricOrder.map((key) => {
    const metric = cycle.latestCycle.metrics[key].companies.find((item) => item.entityKey === entityKey);
    if (!metric?.value) return <details key={key}><summary>{metricNames[key]}: 12-month total unavailable</summary><p>{reasonText(metric?.reason)}</p></details>;
    return <details key={key}><summary>{metricNames[key]}: how {money({ status: "available", value: metric.value })} was calculated</summary><p>{key === "capital_expenditure" ? "Latest fiscal year, plus the current year to date, minus the same months a year earlier." : "Four compatible quarters, using annual minus year-to-date inputs for a derived fourth quarter where needed."} Twelve months ending {metric.anchorPeriodEnd}, {changePercent(metric.percent)} from a year earlier.</p><TraceTerms ids={metric.componentObservationIds ?? []} terms={metric.componentTerms} observations={observations} metric={key} /></details>;
  })}</div>;
}
function TraceTerms({ ids, terms, observations, metric }: { ids: string[]; terms?: Array<{ observationId: string; coefficient: number }>; observations: Tranche4PreviewModel["observations"]; metric: string }) {
  const inputs = terms ?? ids.flatMap((id, index) => {
    if (!id.startsWith("derived-q4:")) return [{ observationId: id, coefficient: metric === "capital_expenditure" && ids.length === 3 && index === 2 ? -1 : 1 }];
    const annual = observations.find(row => row.periodClass === "annual" && id.startsWith(`derived-q4:${row.observationId}:`));
    const ytd = observations.find(row => row.periodClass === "ytd_interim" && id.endsWith(`:${row.observationId}`));
    return annual && ytd ? [{ observationId: annual.observationId, coefficient: 1 }, { observationId: ytd.observationId, coefficient: -1 }] : [{ observationId: id, coefficient: 1 }];
  });
  return <ul>{inputs.map((term, index) => { const row = observations.find(item => item.observationId === term.observationId); return <li key={`${term.observationId}:${index}`}>{row ? <>{term.coefficient < 0 ? "−" : "+"} {money({ status: "available", value: row.value })} · FY{row.fiscalYear} {row.fiscalPeriod}, {row.periodStart} to {row.periodEnd} · <a href={row.source.lawfulSourceUrl} rel="noreferrer">SEC {row.source.form}, filed {row.source.filingDate}</a></> : "Contributing source input unavailable in this view"}</li>; })}</ul>;
}
function SharedInputTrace({ company, observations }: { company: ProductCompany; observations: Tranche4PreviewModel["observations"] }) {
  return <div className="pr-trace">{([["revenue", company.metrics.ttmRevenue], ["capital_expenditure", company.metrics.ttmCapex], ["research_and_development", company.metrics.ttmResearchAndDevelopment]] as const).map(([metric, value]) => <details key={metric}><summary>{metricNames[metric]}: shared-window calculation inputs</summary>{value.componentObservationIds ? <><p>{value.method?.replaceAll("_", " ")} · ends {value.anchorPeriodEnd}</p><TraceTerms ids={value.componentObservationIds} observations={observations} metric={metric} /></> : <p>{value.reason ?? "No calculation inputs available."}</p>}</details>)}</div>;
}
export function ProductCompanyDetail({ analytics, companyModel, entityKey, cycle, growth, disclosures, period }: { analytics: ProductResetAnalytics; companyModel: Tranche4PreviewModel; entityKey: string; period?: string } & InsightProps) {
  const company = analytics.companies.find((item) => item.entityKey === entityKey); const entity = companyModel.entities.find((item) => item.entityKey === entityKey); if (!company || !entity) return null;
  const own = <T extends { entityKey?: string | null }>(rows: T[]) => rows.filter((item) => item.entityKey === entityKey);
  const observations = own(companyModel.observations); const interimHistory = own(companyModel.interimHistory);
  const companyGrowth = growth?.find((item) => item.entityKey === entityKey); const active = interimViews.some(([key]) => key === period) ? period! : "annual"; const path = companyHref(entityKey);
  const hasDisclosures = disclosures?.claims.some((claim) => claim.entityKey === entityKey);
  const latestFiling = observations.reduce<string>((latest, row) => (row.source.filingDate ?? "") > latest ? row.source.filingDate! : latest, "");
  return <><section className="pr-company-hero"><Link href="/companies">← Companies</Link><p className="pr-eyebrow">Company intelligence</p><h1>{company.displayName}</h1><p>Company-wide revenue, capital spending and R&D from official filings.</p><span>{layerName(company.primaryLayer)}</span></section>
    <dl className="pr-dates"><div><dt>Latest eligible period</dt><dd>Ended {company.latestReported.periodEnd}</dd></div><div><dt>Latest filing used</dt><dd>Filed {latestFiling || "date unavailable"}</dd></div>{analytics.release ? <div><dt>Data release</dt><dd>{releaseNumber(analytics.release.releaseId)}, effective {analytics.release.effectiveAt.slice(0, 10)}</dd></div> : null}<div><dt>AI-only spending</dt><dd>No quantified AI share in this release</dd></div></dl>
    {companyGrowth ? <Section index="01" eyebrow="Latest change" title="Growing or slowing?" copy="The newest matching periods in this release."><GrowthTable company={companyGrowth} />{cycle ? <InputTrace cycle={cycle} entityKey={entityKey} observations={observations} /> : null}</Section> : null}
    <Section index="02" eyebrow="Over time" title="How the company is changing." copy="Fiscal years, single quarters and year-to-date totals stay separate."><ViewTabs label="Choose a period type" base={path} name="period" active={active} items={interimViews} /><CompanyCharts company={company} interimHistory={interimHistory} period={active} /></Section>
    {hasDisclosures ? <Section index="03" eyebrow="Spending plans" title="What the company disclosed." copy="Reported amounts, guidance and future leases, kept separate."><SpendingDisclosures data={disclosures!} entityKey={entityKey} /></Section> : null}
    <Section index={hasDisclosures ? "04" : "03"} eyebrow="Compared with others" title="On the shared window." copy={`These 12-month figures end at ${company.commonWindowAnchor.periodEnd}, inside the ${analytics.commonPeriod.commonComparisonQuarter} window every tracked company has reached.`}><div className="pr-snapshot"><article><span>Revenue</span><strong>{money(company.metrics.ttmRevenue)}</strong><small>{changePercent(company.metrics.revenueYoyGrowth.percent)} from a year earlier</small></article><article><span>Capital spending</span><strong>{money(company.metrics.ttmCapex)}</strong><small>{pct(company.metrics.ttmCapexIntensity)} of revenue</small></article><article><span>R&D</span><strong>{money(company.metrics.ttmResearchAndDevelopment)}</strong><small>{pct(company.metrics.ttmResearchAndDevelopmentIntensity)} of revenue</small></article><article><span>Compare</span><strong className="pr-tile-link"><Link href={`/companies?companies=${encodeURIComponent(entityKey)}` as Route}>Side by side →</Link></strong><small>Up to four companies</small></article></div></Section>
    <SharedInputTrace company={company} observations={observations} /><section className="pr-evidence"><ProductCompanyEvidence annual={own(companyModel.annual.chartReadyValues)} interim={own(companyModel.interim.chartReadyValues)} interimHistory={interimHistory} histories={own(companyModel.histories.chartReadyValues)} observations={observations} /></section>
    {analytics.release ? <CiteRelease releaseId={analytics.release.releaseId} manifestHash={analytics.release.manifestHash} path={path} /> : null}</>;
}
