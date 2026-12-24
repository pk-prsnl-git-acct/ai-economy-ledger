import "server-only";

import { getActivePresentation, readPresentationArtifact } from "@/src/server/data-releases/presentation";

export type ProductMetric = { status: "available" | "unavailable" | "available_with_coverage"; value: string | null; percent?: number; reason?: string; anchorPeriodEnd?: string; method?: string; componentObservationIds?: string[] };
export type ProductCompany = {
  entityKey: string; displayName: string; aliases: string[]; primaryLayer: string; primarySubLayer: string; secondaryRoles: string[];
  commonWindowAnchor: { periodEnd: string; reportingQuarter: string };
  latestReported: { periodEnd: string; reportingQuarter: string; newerThanCommonWindow: boolean };
  metrics: { ttmRevenue: ProductMetric; revenueYoyGrowth: ProductMetric; ttmCapex: ProductMetric; ttmCapexIntensity: ProductMetric; ttmResearchAndDevelopment: ProductMetric; ttmResearchAndDevelopmentIntensity: ProductMetric };
  annualHistory: Record<string, Array<{ fiscalYear: string; periodEnd: string; value: string; observationId: string }>>;
};
export type ProductRanking = { rank: number; entityKey: string; displayName: string; value: string | null; percent: number | null };
export type ProductLayer = {
  layerKey: string; taxonomyKey: string; label: string; trackedCompanyCount: number; constituents: Array<{ entityKey: string; displayName: string }>;
  ttmRevenue: ProductMetric & { validCompanyCount: number; trackedCompanyCount: number };
  ttmCapex: ProductMetric & { validCompanyCount: number; trackedCompanyCount: number };
  ttmResearchAndDevelopment: ProductMetric & { validCompanyCount: number; trackedCompanyCount: number };
  ttmCapexIntensity: ProductMetric; ttmResearchAndDevelopmentIntensity: ProductMetric;
};
export type ProductResetAnalytics = {
  contractVersion: string; methodologyVersion: string; artifactHash: string;
  release?: { releaseId: string; effectiveAt: string; manifestHash: string };
  candidateBinding: { candidateId: string; candidateManifestHash: string; candidateObservationsHash: string; taxonomyVersion: string };
  definitions: Record<string, string>;
  commonPeriod: { commonComparisonQuarter: string; cutoffDate: string; dataThrough: string; reconciledCompanyCount: number; totalTrackedCompanyCount: number; newerPartialQuarterCompanyCount: number };
  companies: ProductCompany[]; rankings: Record<string, ProductRanking[]>; layerRollups: ProductLayer[];
  layer5: { layerKey: string; label: string; companyFinancialRollup: null; reason: string };
};

export async function getProductResetAnalyticsIfActive() {
  const active = await getActivePresentation();
  if (!active) return null;
  const artifact = await readPresentationArtifact<ProductResetAnalytics>(active, "presentation-product.json");
  if (artifact.contractVersion !== "product-reset-common-period@1.0.0" || artifact.candidateBinding.candidateId !== active.index.binding.candidateId || artifact.candidateBinding.candidateManifestHash !== active.index.binding.candidateManifestHash || artifact.companies.length !== active.index.binding.entityCount || artifact.commonPeriod.totalTrackedCompanyCount !== active.index.binding.entityCount) {
    throw new Error("Product analytics release membership mismatch");
  }
  return { ...artifact, release: { releaseId: active.index.binding.releaseId, effectiveAt: active.effectiveAt, manifestHash: active.index.binding.releaseManifestHash } };
}
