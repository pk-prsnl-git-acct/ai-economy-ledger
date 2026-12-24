import type { Metadata } from "next";
import Link from "next/link";
import type { Route } from "next";

import { AppShell, HeroSection } from "@/components/ledger";
import { CandidateNotice, DataNavigation, ReleaseUnavailablePanel } from "@/components/data-release";
import { isProductionReleaseUnavailable } from "@/src/server/data-releases/production-transport";
import { listReleaseHistory, listReleases } from "@/src/server/data-releases/runtime";
import { routeMetadata } from "@/src/ui/metadata";
import { findPublicRoute } from "@/src/ui/site-map";
import { formatReleaseLabel, formatReleaseStatus } from "@/src/ui/public-presentation";

const route = findPublicRoute("/data/releases");
export const metadata: Metadata = routeMetadata(route.title, route.description, route.href);

export const dynamic = "force-dynamic";

export default async function ReleasesPage() {
  let releases;
  let history;
  try {
    releases = await listReleases();
    // A history problem never hides the current release.
    history = await listReleaseHistory().catch(() => null);
  } catch (error) {
    if (!isProductionReleaseUnavailable(error)) throw error;
    return <AppShell><HeroSection route={route} /><DataNavigation /><ReleaseUnavailablePanel surface="release index" /></AppShell>;
  }
  return <AppShell><HeroSection route={route} /><CandidateNotice /><DataNavigation /><section className="release-list">{releases.map((release) => <Link className="panel release-row" href={`/data/releases/${encodeURIComponent(release.releaseId)}` as Route} key={release.releaseId}><div><span className="panel-label">{formatReleaseStatus(release.status)}</span><h2>{formatReleaseLabel({ sequence: Number(release.releaseId.split(":")[1]), status: release.status, effectiveAt: release.effectiveAt })}</h2><p>Manifest hash available in technical release details.</p></div><div><strong>{release.laneCounts.latest_source_attributed}</strong><span>source-attributed</span><strong>{release.laneCounts.verified}</strong><span>verified</span></div></Link>)}</section>{history ? <section className="release-list" aria-label="Earlier releases">{history.filter((entry) => !releases.some((release) => release.releaseId === entry.releaseId)).map((entry) => <article className="panel release-row" key={entry.releaseId}><div><span className="panel-label">Earlier release</span><h2>Release {entry.releaseId.split(":")[1]}</h2><p>Published {entry.publishedAt.slice(0, 10)} · {entry.latestSourceAttributedCount.toLocaleString("en-US")} figures</p><p><a href={`/api/data/releases/${encodeURIComponent(entry.releaseId)}/artifacts/records-latest-source-attributed.csv`}>CSV</a> · <a href={`/api/data/releases/${encodeURIComponent(entry.releaseId)}/artifacts/manifest.json`}>Manifest</a></p></div></article>)}</section> : <p className="analytics-explainer">Only the current release can be opened here at the moment. Earlier releases are kept unchanged but are not yet available on this page.</p>}</AppShell>;
}
