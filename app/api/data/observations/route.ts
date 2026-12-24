import { apiError } from "@/src/server/data-releases/http";
import { getActiveInsights, readExplorer } from "@/src/server/release-insights/reader";
import { toCsv } from "@/src/server/release-insights/csv";
import { matchExplorerRows, parseExplorerFilters } from "@/src/server/release-insights/explorer";

export const dynamic = "force-dynamic";
const failure = (status: number, code: string) => Response.json({ error: { code } }, { status, headers: { "Cache-Control": "no-store" } });

async function respond(request: Request) {
  const insights = await getActiveInsights();
  if (!insights) return failure(503, "filtered_export_unavailable");
  const input = Object.fromEntries(new URL(request.url).searchParams);
  if (input.releaseId && input.releaseId !== insights.binding.releaseId) return failure(409, "release_changed_reload_view");
  const artifact = await readExplorer(insights);
  const { filters, ignored } = parseExplorerFilters(input, artifact);
  if (ignored.length) return failure(400, `unknown_${ignored[0]}`);
  if (input.format && !["csv", "json"].includes(input.format)) return failure(400, "unknown_format");
  const rows = matchExplorerRows(artifact, filters);
  const { releaseId, releaseManifestHash } = insights.binding;
  const headers = { "Cache-Control": "public, max-age=60", "X-Release-Id": releaseId, "X-Content-Type-Options": "nosniff" };
  if (input.format !== "csv") return Response.json({ releaseId, releaseManifestHash, matched: rows.length, observations: rows }, { headers });
  const columns = ["entityKey", "displayName", "metricKey", "periodClass", "fiscalYear", "fiscalPeriod", "periodStart", "periodEnd", "value", "form", "accession", "filingDate", "trustState", "sourceUrl"] as const;
  return new Response(toCsv(["releaseId", ...columns], rows.map((row) => [releaseId, ...columns.map((column) => row[column])])), { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="ai-economy-ledger-filtered.csv"' } });
}

export async function GET(request: Request) {
  try { return await respond(request); } catch (error) { return apiError(error); }
}
