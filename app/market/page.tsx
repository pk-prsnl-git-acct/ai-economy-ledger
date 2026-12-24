import { PresentationUnavailable } from "@/components/presentation-unavailable";
import type { Metadata } from "next";

import { ReleaseUnavailablePanel } from "@/components/data-release";
import { AppShell, HeroSection } from "@/components/ledger";
import { MarketScope } from "@/components/release-trust";
import { CandidateTrends } from "@/components/tranche4-candidate-preview";
import { ProductTrends } from "@/components/product-reset";
import { getProductionReleaseTransport, isProductionReleaseUnavailable } from "@/src/server/data-releases/production-transport";
import { currentReleaseId, getReleaseManifest, getReleaseRecords, getSources } from "@/src/server/data-releases/runtime";
import { getTranche4ProductionModelIfActive } from "@/src/server/tranche4/production-model";
import { getProductResetAnalyticsIfActive } from "@/src/server/product-reset/analytics";
import { getActiveInsights, readExplorer, readLatestCycle } from "@/src/server/release-insights/reader";
import { matchExplorerRows, parseExplorerFilters } from "@/src/server/release-insights/explorer";
import { resolveCompanyKey } from "@/src/ui/company-slugs";
import { routeMetadata } from "@/src/ui/metadata";
import { findPublicRoute } from "@/src/ui/site-map";

const route = findPublicRoute("/market");
export const metadata: Metadata = routeMetadata(route.title, route.description, route.href);

export const dynamic = "force-dynamic";

export default async function MarketPage({ searchParams }: { searchParams: Promise<{ view?: string | string[]; company?: string | string[] }> }) {
  const product = await getProductResetAnalyticsIfActive();
  if (product) {
    const insights = await getActiveInsights(product.release?.releaseId);
    const { view, company } = await searchParams;
    const selectedCompany = typeof company === "string" ? resolveCompanyKey(company) : null;
    let interimRows = insights ? [] as ReturnType<typeof matchExplorerRows> : undefined;
    if (insights && (view === "quarter" || view === "ytd")) {
      const artifact = await readExplorer(insights);
      const selected = product.companies.some(item => item.entityKey === selectedCompany) ? selectedCompany! : product.companies[0].entityKey;
      interimRows = matchExplorerRows(artifact, parseExplorerFilters({ company: selected }, artifact).filters);
    }
    return <AppShell variant="product"><ProductTrends analytics={product} cycle={insights ? await readLatestCycle(insights) : null} view={typeof view === "string" ? view : undefined} interimRows={interimRows} selectedCompany={selectedCompany ?? undefined} /></AppShell>;
  }
  const tranche4 = await getTranche4ProductionModelIfActive("trends");
  if (tranche4) return <AppShell><HeroSection route={route} /><CandidateTrends model={tranche4.model} mode="production" /></AppShell>;

  if (await getProductionReleaseTransport()) return <AppShell><PresentationUnavailable /></AppShell>;

  let manifest;
  let records;
  let sources;
  try {
    const releaseId = await currentReleaseId();
    manifest = await getReleaseManifest(releaseId);
    records = (await getReleaseRecords(releaseId, "latest_source_attributed")).records;
    sources = (await getSources(releaseId)).sources;
  } catch (error) {
    if (!isProductionReleaseUnavailable(error)) throw error;
    return <AppShell><HeroSection route={route} /><ReleaseUnavailablePanel surface="market scope" /></AppShell>;
  }
  return <AppShell><MarketScope manifest={manifest} records={records} sources={sources} /></AppShell>;
}
