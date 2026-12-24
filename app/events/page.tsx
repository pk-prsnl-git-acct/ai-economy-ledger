import ObservationsPage from "../observations/page";
import { routeMetadata } from "@/src/ui/metadata";
import { findPublicRoute } from "@/src/ui/site-map";

const route = findPublicRoute("/events");
export const metadata = routeMetadata(route.title, route.description, route.href);
export const dynamic = "force-dynamic";
export default ObservationsPage;
