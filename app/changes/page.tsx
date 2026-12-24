import type { Metadata } from "next";
import { AppShell } from "@/components/ledger";
import { CiteRelease, ReleaseChanges } from "@/components/insights";
import { getActiveInsights, readReleaseChange } from "@/src/server/release-insights/reader";
import { routeMetadata } from "@/src/ui/metadata";
import { releaseNumber } from "@/src/ui/product-format";

const base = routeMetadata("What changed in the latest release", "Every figure added, removed or changed between the two latest AI Economy Ledger releases.", "/changes");
export const metadata: Metadata = { ...base, alternates: { canonical: "/changes", types: { "application/atom+xml": "/changes/feed.xml" } } };
export const dynamic = "force-dynamic";

export default async function ChangesPage() {
  const insights = await getActiveInsights();
  if (!insights) return <AppShell variant="product"><section className="pr-page"><p className="pr-eyebrow">What changed</p><h1>No comparison for this release yet</h1><p>The current release has no matching change report. Nothing from another release is shown in its place.</p></section></AppShell>;
  const { binding } = insights;
  return <AppShell variant="product"><section className="pr-page"><p className="pr-eyebrow">What changed</p><h1>{releaseNumber(binding.releaseId)} compared with {releaseNumber(binding.predecessorReleaseId)}</h1><p>Every figure added, removed or changed since the release before. <a href="/changes/feed.xml">Follow by feed</a> · <a href={`/api/data/insights?view=changes&format=csv&releaseId=${encodeURIComponent(binding.releaseId)}`}>Download CSV</a></p><ReleaseChanges change={await readReleaseChange(insights)} releaseId={binding.releaseId} predecessorId={binding.predecessorReleaseId} /></section><CiteRelease releaseId={binding.releaseId} manifestHash={binding.releaseManifestHash} path="/changes" /></AppShell>;
}
