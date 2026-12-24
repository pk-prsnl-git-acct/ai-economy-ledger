import { apiError } from "@/src/server/data-releases/http";
import { getActiveInsights, readGrowth, readLatestCycle, readReleaseChange } from "@/src/server/release-insights/reader";
import { toCsv } from "@/src/server/release-insights/csv";

export const dynamic = "force-dynamic";
const failure = (status: number, code: string) => Response.json({ error: { code } }, { status, headers: { "Cache-Control": "no-store" } });

async function respond(request: Request) {
  const params = new URL(request.url).searchParams;
  const view = params.get("view") ?? "cycle", format = params.get("format") ?? "json";
  if (!["cycle", "growth", "changes"].includes(view)) return failure(400, "unknown_view");
  if (!["json", "csv"].includes(format)) return failure(400, "unknown_format");
  const insights = await getActiveInsights();
  if (!insights) return failure(503, "insights_unavailable");
  if (params.get("releaseId") && params.get("releaseId") !== insights.binding.releaseId) return failure(409, "release_changed_reload_view");
  const { binding } = insights;
  const headers = { "Cache-Control": "public, max-age=60", "X-Release-Id": binding.releaseId, "X-Content-Type-Options": "nosniff" };
  const csv = (header: string[], rows: Array<Array<string | number | null | undefined>>) => new Response(toCsv(["releaseId", ...header], rows.map((row) => [binding.releaseId, ...row])), { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="ai-economy-ledger-${view}.csv"` } });
  if (view === "changes") {
    const change = await readReleaseChange(insights);
    if (format === "json") return Response.json({ binding, change }, { headers });
    return csv(["change", "entityKey", "displayName", "metricKey", "periodClass", "fiscalYear", "fiscalPeriod", "periodEnd", "previousValue", "value", "filingDate", "sourceUrl"], (["added", "removed", "valueChanged", "attributeChanged"] as const).flatMap((kind) => change[kind].map((row) => [kind, row.entityKey, row.displayName, row.metricKey, row.periodClass, row.fiscalYear, row.fiscalPeriod, row.periodEnd, row.previousValue, row.value, row.filingDate, row.sourceUrl])));
  }
  if (view === "growth") {
    const companies = await readGrowth(insights);
    if (format === "json") return Response.json({ binding, companies }, { headers });
    return csv(["entityKey", "displayName", "metricKey", "comparison", "status", "percent", "currentValue", "priorValue", "currentPeriodEnd", "priorPeriodEnd", "reason"], companies.flatMap((company) => Object.entries(company.metrics).flatMap(([metric, comparisons]) => Object.entries(comparisons).map(([comparison, growth]) => growth.status === "available" ? [company.entityKey, company.displayName, metric, comparison, growth.status, growth.percent, growth.currentValue, growth.priorValue, growth.currentPeriodEnd, growth.priorPeriodEnd, ""] : [company.entityKey, company.displayName, metric, comparison, growth.status, "", "", "", growth.currentPeriodEnd, growth.priorPeriodEnd, growth.reason]))));
  }
  const cycle = await readLatestCycle(insights);
  if (format === "json") return Response.json({ binding, ...cycle }, { headers });
  return csv(["window", "entityKey", "displayName", "metricKey", "status", "trailing12Months", "priorTrailing12Months", "percent", "periodEnd", "reason"], Object.entries(cycle.latestCycle.metrics).flatMap(([metric, value]) => value.companies.map((company) => [cycle.latestCycle.window, company.entityKey, company.displayName, metric, company.status, company.value, company.priorValue, company.percent, company.anchorPeriodEnd, company.reason])));
}

export async function GET(request: Request) {
  try { return await respond(request); } catch (error) { return apiError(error); }
}
