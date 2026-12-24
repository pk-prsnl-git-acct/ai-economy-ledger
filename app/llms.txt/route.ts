import { getProductResetAnalyticsIfActive } from "@/src/server/product-reset/analytics";

export const dynamic = "force-dynamic";
export async function GET() {
  const product = await getProductResetAnalyticsIfActive().catch(() => null);
  const body = `# AI Economy Ledger

> Company-wide revenue, capital spending and R&D for public companies in the AI economy, taken from official filings.

${product?.release ? `Current release: ${product.release.releaseId}, effective ${product.release.effectiveAt.slice(0, 10)}, ${product.companies.length} companies.\n` : ""}
## How to use the figures
- Amounts are company-wide. They are not AI-only spending.
- Fiscal-year, single-quarter and year-to-date amounts are different and must not be mixed.
- A missing value means unavailable, not zero.
- Cite the release id with any figure.

## Pages
- [What changed](https://aieconomyledger.com/changes): differences from the release before
- [Trends](https://aieconomyledger.com/market): rolling 12-month and fiscal-year charts
- [Companies](https://aieconomyledger.com/companies): company profiles and comparison
- [Data Explorer](https://aieconomyledger.com/observations): search every figure
- [Methodology](https://aieconomyledger.com/methodology): definitions and limits

## Data
- [Releases](https://aieconomyledger.com/api/data/releases): current release id and checksums
- [Filtered figures](https://aieconomyledger.com/api/data/observations?company=entity:company:microsoft&metric=revenue&format=json): JSON or CSV
- [Growth and totals](https://aieconomyledger.com/api/data/insights?view=growth&format=csv): views are cycle, growth and changes
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
