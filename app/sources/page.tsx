import DataSourcesPage from "@/app/data/sources/page";
import type { Metadata } from "next";
import { routeMetadata } from "@/src/ui/metadata";
import { findPublicRoute } from "@/src/ui/site-map";
const route = findPublicRoute("/sources");
export const metadata: Metadata = routeMetadata(route.title, route.description, route.href);
export const dynamic = "force-dynamic";
export default async function SourcesPage() { return DataSourcesPage(); }
