import type { ExplorerArtifact, MetricKey } from "./reader";

export const EXPLORER_PAGE_SIZE = 50;
export type ExplorerFilters = { q: string; company: string; metric: string; period: string; year: string; page: number };
export type ExplorerRow = { entityKey: string; displayName: string; metricKey: MetricKey; periodClass: string; fiscalYear: number; fiscalPeriod: string; periodStart: string; periodEnd: string; value: string; form: string; accession: string; filingDate: string; trustState: string; evidenceSetKey: string; sourceUrl: string };
export type ExplorerResult = { rows: ExplorerRow[]; matched: number; total: number; page: number; pageCount: number; filters: ExplorerFilters; ignored: string[]; options: { companies: Array<{ entityKey: string; displayName: string }>; metrics: string[]; periods: string[]; years: number[] } };

const words: Record<string, string> = { revenue: "revenue sales", capital_expenditure: "capital expenditure capex", research_and_development: "research and development r&d", annual: "annual", quarter: "quarter quarterly", ytd_interim: "year-to-date ytd" };
type Input = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 200) ?? "";

// Every filter value is checked against the release. Unknown values are dropped and reported, never guessed.
export function parseExplorerFilters(input: Input, artifact: ExplorerArtifact) {
  const ignored: string[] = [];
  const pick = (name: string, allowed: string[]) => {
    const value = first(input[name]);
    if (!value || allowed.includes(value)) return value;
    ignored.push(name);
    return "";
  };
  const page = Number(first(input.page) || 1);
  const filters: ExplorerFilters = {
    q: first(input.q), company: pick("company", artifact.companies.map((company) => company.entityKey)), metric: pick("metric", artifact.metrics),
    period: pick("period", artifact.periodClasses), year: pick("year", [...new Set(artifact.rows.map((row) => `${row[3]}`))]), page: Number.isSafeInteger(page) && page > 0 ? page : 1
  };
  return { filters, ignored };
}

export function matchExplorerRows(artifact: ExplorerArtifact, filters: ExplorerFilters): ExplorerRow[] {
  const terms = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const result: ExplorerRow[] = [];
  for (const [companyIndex, metricIndex, classIndex, fiscalYear, fiscalPeriod, periodStart, periodEnd, value, form, accession, filingDate, trustState, evidenceSetKey] of artifact.rows) {
    const company = artifact.companies[companyIndex], metricKey = artifact.metrics[metricIndex], periodClass = artifact.periodClasses[classIndex];
    if ((filters.company && company.entityKey !== filters.company) || (filters.metric && metricKey !== filters.metric) || (filters.period && periodClass !== filters.period) || (filters.year && `${fiscalYear}` !== filters.year)) continue;
    if (terms.length) {
      const text = `${company.displayName} ${company.entityKey.split(":").at(-1)} ${words[metricKey]} ${words[periodClass]} fy${fiscalYear} ${fiscalYear} ${fiscalPeriod} ${periodEnd} ${form} ${accession}`.toLowerCase();
      if (!terms.every((term) => text.includes(term))) continue;
    }
    result.push({ entityKey: company.entityKey, displayName: company.displayName, metricKey, periodClass, fiscalYear, fiscalPeriod, periodStart, periodEnd, value, form, accession, filingDate, trustState, evidenceSetKey, sourceUrl: `https://www.sec.gov/Archives/edgar/data/${company.cik}/${accession.replaceAll("-", "")}/` });
  }
  return result.sort((a, b) => b.periodEnd.localeCompare(a.periodEnd) || a.displayName.localeCompare(b.displayName) || a.metricKey.localeCompare(b.metricKey) || a.periodStart.localeCompare(b.periodStart));
}

export function queryExplorer(artifact: ExplorerArtifact, input: Input): ExplorerResult {
  const { filters, ignored } = parseExplorerFilters(input, artifact);
  const matches = matchExplorerRows(artifact, filters);
  const pageCount = Math.max(1, Math.ceil(matches.length / EXPLORER_PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  return {
    rows: matches.slice((page - 1) * EXPLORER_PAGE_SIZE, page * EXPLORER_PAGE_SIZE), matched: matches.length, total: artifact.rows.length, page, pageCount, filters: { ...filters, page }, ignored,
    options: { companies: [...artifact.companies].sort((a, b) => a.displayName.localeCompare(b.displayName)), metrics: artifact.metrics, periods: artifact.periodClasses, years: [...new Set(artifact.rows.map((row) => row[3]))].sort((a, b) => b - a) }
  };
}

export function explorerHref(path: string, filters: ExplorerFilters, extra: Record<string, string> = {}) {
  const params = new URLSearchParams();
  for (const name of ["q", "company", "metric", "period", "year"] as const) if (filters[name]) params.set(name, filters[name]);
  for (const [name, value] of Object.entries(extra)) params.set(name, value);
  return params.size ? `${path}?${params}` : path;
}
