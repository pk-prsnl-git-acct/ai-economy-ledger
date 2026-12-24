import type { Metadata } from "next";

import { AppShell, HeroSection } from "@/components/ledger";
import { CandidateNotice, DataNavigation, ReleaseUnavailablePanel } from "@/components/data-release";
import { isProductionReleaseUnavailable } from "@/src/server/data-releases/production-transport";
import { currentReleaseId, getReleaseManifest, getRevisions } from "@/src/server/data-releases/runtime";
import { routeMetadata } from "@/src/ui/metadata";
import { findPublicRoute } from "@/src/ui/site-map";

const route = findPublicRoute("/data/revisions");
export const metadata: Metadata = routeMetadata(route.title, route.description, route.href);

export const dynamic = "force-dynamic";

export default async function RevisionsPage() {
  let revisionCount;
  try {
    const manifest = await getReleaseManifest(await currentReleaseId());
    const declaredCount = manifest.artifacts.find((artifact) => artifact.name === "revisions.json")?.rowCount;
    revisionCount = Number.isSafeInteger(declaredCount) && declaredCount !== null && declaredCount !== undefined
      ? declaredCount
      : (await getRevisions()).revisions.length;
  } catch (error) {
    if (!isProductionReleaseUnavailable(error)) throw error;
    return <AppShell><HeroSection route={route} /><DataNavigation /><ReleaseUnavailablePanel surface="revision history" /></AppShell>;
  }
  return <AppShell><HeroSection route={route} /><CandidateNotice /><DataNavigation /><section className="panel empty-feed"><p className="panel-label">Current release delta</p><h2>{revisionCount === 0 ? "No prior release, so no semantic delta" : `${revisionCount} revision events`}</h2><p>The first candidate establishes immutable history. Future value, metadata, trust, visibility, eligibility, source, amendment, restatement, supersession, and withdrawal changes will appear here instead of rewriting it.</p></section></AppShell>;
}
