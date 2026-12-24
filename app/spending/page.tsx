import type { Metadata } from "next";
import { AppShell } from "@/components/ledger";
import { SpendingDisclosures } from "@/components/insights";
import { getCapexDisclosures } from "@/src/server/release-insights/reader";
import { routeMetadata } from "@/src/ui/metadata";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const data = await getCapexDisclosures().catch(() => null);
  return { ...routeMetadata("What five big spenders disclosed", "Capital spending, guidance and lease commitments disclosed by Microsoft, Amazon, Alphabet, Meta and Oracle, linked to company sources.", "/spending"), ...(data?.reviewState === "human_reviewed" ? {} : { robots: { index: false } }) };
}

export default async function SpendingPage() {
  const data = await getCapexDisclosures();
  return <AppShell variant="product"><section className="pr-page"><p className="pr-eyebrow">Spending disclosures</p><h1>What five big spenders disclosed</h1>{data ? <><p>Microsoft, Amazon, Alphabet, Meta and Oracle, for their two latest reporting periods. Reported spending, guidance and future leases stay separate.</p><SpendingDisclosures data={data} /></> : <p>This comparison is not published yet. It will appear once a person has checked every figure against its source.</p>}</section></AppShell>;
}
