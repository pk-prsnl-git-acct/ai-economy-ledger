import { PresentationUnavailable } from "@/components/presentation-unavailable";
import type { Metadata, Route } from "next";
import { notFound, redirect } from "next/navigation";

import { ReleaseUnavailablePanel } from "@/components/data-release";
import { CompanyDetail } from "@/components/production-ledger";
import { AppShell } from "@/components/ledger";
import { ProductCompanyDetail } from "@/components/product-reset";
import { getProductionReleaseTransport, isProductionReleaseUnavailable } from "@/src/server/data-releases/production-transport";
import { currentReleaseId, getReleaseRecords } from "@/src/server/data-releases/runtime";
import { getTranche4ProductionModelIfActive } from "@/src/server/tranche4/production-model";
import { getProductResetAnalyticsIfActive } from "@/src/server/product-reset/analytics";
import { getActiveInsights, getCapexDisclosures, readGrowth, readLatestCycle } from "@/src/server/release-insights/reader";
import { companyHref, resolveCompanyKey } from "@/src/ui/company-slugs";
import { routeMetadata } from "@/src/ui/metadata";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ entityKey: string }>; searchParams: Promise<{ period?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { entityKey } = await params;
  const key = resolveCompanyKey(entityKey);
  const company = key ? (await getProductResetAnalyticsIfActive().catch(() => null))?.companies.find((item) => item.entityKey === key) : null;
  if (!company) return { title: "Company details" };
  return routeMetadata(`${company.displayName} capital spending, revenue and R&D`, `${company.displayName} company-wide capital spending, revenue and R&D from official filings, with growth by matching period and source links.`, companyHref(company.entityKey));
}

export default async function CompanyDetailPage({ params, searchParams }: Props) {
  const { entityKey } = await params;
  const canonicalKey = resolveCompanyKey(entityKey);
  if (!canonicalKey) notFound();
  const product = await getProductResetAnalyticsIfActive();
  if (product) {
    // A known release never falls through to the full-record read, so an unknown company is a quick 404.
    if (!product.companies.some((company) => company.entityKey === canonicalKey)) notFound();
    const { period } = await searchParams;
    if (entityKey !== canonicalKey.split(":").at(-1)) redirect(`${companyHref(canonicalKey)}${typeof period === "string" && ["annual", "quarter", "ytd"].includes(period) ? `?period=${period}` : ""}` as Route);
    const tranche4 = await getTranche4ProductionModelIfActive({ company: canonicalKey });
    if (!tranche4) notFound();
    if (product.release && tranche4.releaseId !== product.release.releaseId) throw new Error("The release changed while this page was loading");
    const insights = await getActiveInsights(product.release?.releaseId);
    const cycle = insights ? await readLatestCycle(insights) : null;
    const growth = insights ? await readGrowth(insights) : null;
    return <AppShell variant="product"><ProductCompanyDetail analytics={product} companyModel={tranche4.model} entityKey={canonicalKey} cycle={cycle} growth={growth} disclosures={await getCapexDisclosures(product.release?.releaseId)} period={typeof period === "string" ? period : undefined} /></AppShell>;
  }
  // The embedded fallback release keeps its original company keys, including Alphabet.
  const decodedEntityKey = decodeURIComponent(entityKey);

  if (await getProductionReleaseTransport()) return <AppShell><PresentationUnavailable /></AppShell>;

  let releaseId;
  let records;
  try {
    releaseId = await currentReleaseId();
    records = await getReleaseRecords(releaseId, "latest_source_attributed");
  } catch (error) {
    if (!isProductionReleaseUnavailable(error)) throw error;
    return <AppShell><ReleaseUnavailablePanel surface="company details" /></AppShell>;
  }
  return <AppShell><CompanyDetail entityKey={decodedEntityKey} records={records.records} releaseId={releaseId} /></AppShell>;
}
