import Link from "next/link";
import { AppShell } from "@/components/ledger";

export default function NotFound() {
  return <AppShell variant="product"><section className="pr-page"><p className="pr-eyebrow">404</p><h1>We could not find that page</h1><p>The address may be wrong, or the company is not in the current release.</p><p><Link href="/companies">See all companies</Link> · <Link href="/observations">Search the data</Link></p></section></AppShell>;
}
