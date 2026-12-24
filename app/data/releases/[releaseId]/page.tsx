import { notFound } from "next/navigation";

import { AppShell } from "@/components/ledger";
import { CandidateNotice, DataNavigation, ReleaseUnavailablePanel } from "@/components/data-release";
import { ReleaseManifestDetail } from "@/components/release-trust";
import { isProductionReleaseUnavailable } from "@/src/server/data-releases/production-transport";
import { getReleaseManifest, getSources } from "@/src/server/data-releases/runtime";

export default async function ReleaseDetailPage({ params }: { params: Promise<{ releaseId: string }> }) {
  const { releaseId } = await params;
  let manifest;
  let sources;
  try {
    // Large production releases must not parse several R2 artifacts at once in
    // one Worker invocation; that can exceed the edge CPU budget.
    manifest = await getReleaseManifest(releaseId);
    sources = (await getSources(releaseId)).sources;
  } catch (error) {
    if (isProductionReleaseUnavailable(error)) return <AppShell><DataNavigation /><ReleaseUnavailablePanel surface="release detail" /></AppShell>;
    notFound();
  }
  return <AppShell><CandidateNotice /><DataNavigation /><ReleaseManifestDetail manifest={manifest} sources={sources} /></AppShell>;
}
