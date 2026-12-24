import type { MetadataRoute } from "next";

import { getProductResetAnalyticsIfActive } from "@/src/server/product-reset/analytics";
import { getCapexDisclosures } from "@/src/server/release-insights/reader";
import { companyHref } from "@/src/ui/company-slugs";

export const dynamic = "force-dynamic";
// Only pages with released content. Empty planned-coverage pages stay out.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const product = await getProductResetAnalyticsIfActive().catch(() => null);
  const disclosures = await getCapexDisclosures().catch(() => null);
  const paths = ["/", "/ai-stack", "/market", "/companies", "/observations", "/data", "/data/releases", "/data/coverage", "/methodology", "/sources", ...(product ? ["/changes", ...product.companies.map((company) => companyHref(company.entityKey))] : []), ...(disclosures?.reviewState === "human_reviewed" ? ["/spending"] : [])];
  return paths.map((path) => ({ url: `https://aieconomyledger.com${path === "/" ? "" : path}`, ...(product?.release ? { lastModified: product.release.effectiveAt } : {}) }));
}
