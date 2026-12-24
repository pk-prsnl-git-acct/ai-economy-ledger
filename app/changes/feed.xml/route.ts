import { apiError } from "@/src/server/data-releases/http";
import { getActiveInsights, readReleaseChange } from "@/src/server/release-insights/reader";
import { changeSummary, xml } from "@/src/server/release-insights/summary";

export const dynamic = "force-dynamic";
async function respond() {
  const site = "https://aieconomyledger.com";
  const insights = await getActiveInsights();
  const updated = insights?.effectiveAt ?? "2026-12-24T00:00:00.000Z";
  const entry = insights ? `<entry><id>${xml(`${site}/changes#${insights.binding.releaseId}`)}</id><title>${xml(`Release ${insights.binding.releaseId.split(":")[1]}`)}</title><link href="${site}/changes"/><updated>${xml(updated)}</updated><summary>${xml(changeSummary(await readReleaseChange(insights)))}</summary></entry>` : "";
  return new Response(`<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom"><id>${site}/changes</id><title>AI Economy Ledger releases</title><author><name>AI Economy Ledger</name></author><link rel="self" href="${site}/changes/feed.xml"/><updated>${xml(updated)}</updated>${entry}</feed>\n`, { headers: { "Content-Type": "application/atom+xml; charset=utf-8", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" } });
}

export async function GET() {
  try { return await respond(); } catch (error) { return apiError(error); }
}
