import { PresentationUnavailable } from "@/components/presentation-unavailable";
import type { Metadata } from "next";

import { ReleaseUnavailablePanel } from "@/components/data-release";
import { AppShell, HeroSection } from "@/components/ledger";
import { ObservationLedger } from "@/components/production-ledger";
import { CandidateObservationExplorer } from "@/components/tranche4-candidate-preview";
import { getProductionReleaseTransport, isProductionReleaseUnavailable } from "@/src/server/data-releases/production-transport";
import { currentReleaseId, getReleaseRecords } from "@/src/server/data-releases/runtime";
import { getTranche4ProductionObservationPageIfActive } from "@/src/server/tranche4/production-model";
import { ExplorerView } from "@/components/insights";
import { queryExplorer } from "@/src/server/release-insights/explorer";
import { getActiveInsights, readExplorer } from "@/src/server/release-insights/reader";
import { routeMetadata } from "@/src/ui/metadata";
import { findPublicRoute } from "@/src/ui/site-map";

const route = findPublicRoute("/observations");
export const metadata: Metadata = routeMetadata(route.title, route.description, route.href);
export const dynamic = "force-dynamic";

export default async function ObservationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const insights = await getActiveInsights();
  if (insights) return <AppShell><HeroSection route={{ ...route, title: "Search every reported figure.", description: "Filter by company, metric, period and year. Every row links to its official filing." }} /><ExplorerView result={queryExplorer(await readExplorer(insights), params)} releaseId={insights.binding.releaseId} /></AppShell>;
  const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  const page = Number.parseInt(first(params.page) ?? "1", 10);
  const tranche4 = await getTranche4ProductionObservationPageIfActive(Number.isSafeInteger(page) ? page : 1, first(params.q) ?? "");
  if (tranche4) return <AppShell><HeroSection route={route} /><CandidateObservationExplorer result={tranche4.result} releaseId={tranche4.releaseId} /></AppShell>;
  if (await getProductionReleaseTransport()) return <AppShell><PresentationUnavailable /></AppShell>;

  let releaseId;
  let records;
  try {
    releaseId = await currentReleaseId();
    records = await getReleaseRecords(releaseId, "latest_source_attributed");
  } catch (error) {
    if (!isProductionReleaseUnavailable(error)) throw error;
    return <AppShell><HeroSection route={route} /><ReleaseUnavailablePanel surface="observation ledger" /></AppShell>;
  }
  return <AppShell><HeroSection route={route} /><ObservationLedger records={records.records} releaseId={releaseId} /></AppShell>;
}
