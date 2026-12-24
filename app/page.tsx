import { PresentationUnavailable } from "@/components/presentation-unavailable";
import type { Metadata } from "next";

import { AppShell, HeroSection } from "@/components/ledger";
import { ReleaseUnavailablePanel } from "@/components/data-release";
import { FiveLayerStack, LatestObservations, ReleaseSummary, ScopeLimitations } from "@/components/five-layer-overview";
import { CandidatePreviewHome } from "@/components/tranche4-candidate-preview";
import { ProductOverview } from "@/components/product-reset";
import { getProductionReleaseTransport, isProductionReleaseUnavailable } from "@/src/server/data-releases/production-transport";
import { currentReleaseId, getReleaseManifest, getReleaseRecords, getSources } from "@/src/server/data-releases/runtime";
import { getTranche4ProductionModelIfActive } from "@/src/server/tranche4/production-model";
import { getProductResetAnalyticsIfActive } from "@/src/server/product-reset/analytics";
import { getActiveInsights, getCapexDisclosures, readLatestCycle, readReleaseChange } from "@/src/server/release-insights/reader";
import { routeMetadata } from "@/src/ui/metadata";
import { findPublicRoute } from "@/src/ui/site-map";

const route = findPublicRoute("/");

export const metadata: Metadata = routeMetadata(route.title, route.description, route.href);
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const product = await getProductResetAnalyticsIfActive();
  if (product) {
    const insights = await getActiveInsights(product.release?.releaseId);
    const cycle = insights ? await readLatestCycle(insights) : null;
    const change = insights ? await readReleaseChange(insights) : null;
    const dataset = {
      "@context": "https://schema.org", "@type": "Dataset", name: "AI Economy Ledger", url: "https://aieconomyledger.com",
      description: "Company-wide revenue, capital spending and R&D for public companies in the AI economy, from official filings. Amounts are not AI-only spending.",
      version: product.release?.releaseId, dateModified: product.release?.effectiveAt, isAccessibleForFree: true,
      distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: "https://aieconomyledger.com/api/data/observations?format=csv&releaseId=" + encodeURIComponent(product.release?.releaseId ?? "") }, { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: "https://aieconomyledger.com/api/data/observations?format=json&releaseId=" + encodeURIComponent(product.release?.releaseId ?? "") }]
    };
    return <AppShell variant="product">{cycle ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dataset).replaceAll("<", "\\u003c") }} /> : null}<ProductOverview analytics={product} cycle={cycle} change={change} disclosures={await getCapexDisclosures(product.release?.releaseId)} /></AppShell>;
  }
  const tranche4 = await getTranche4ProductionModelIfActive();
  if (tranche4) return <AppShell><CandidatePreviewHome model={tranche4.model} mode="production" /></AppShell>;

  if (await getProductionReleaseTransport()) return <AppShell><PresentationUnavailable /></AppShell>;

  let manifest;
  let latest;
  let sourceManifest;
  try {
    const releaseId = await currentReleaseId();
    manifest = await getReleaseManifest(releaseId);
    latest = await getReleaseRecords(releaseId, "latest_source_attributed");
    sourceManifest = await getSources(releaseId);
  } catch (error) {
    if (!isProductionReleaseUnavailable(error)) throw error;
    return <AppShell><HeroSection route={route} /><ReleaseUnavailablePanel surface="overview data" /></AppShell>;
  }
  return (
    <AppShell>
      <HeroSection route={route} />
      <ReleaseSummary manifest={manifest} records={latest.records} sources={sourceManifest.sources} />
      <FiveLayerStack records={latest.records} />
      <LatestObservations records={latest.records} />
      <ScopeLimitations />
    </AppShell>
  );
}
