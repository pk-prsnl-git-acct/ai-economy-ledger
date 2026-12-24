import { apiError } from "@/src/server/data-releases/http";
import { listReleaseHistory } from "@/src/server/data-releases/runtime";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const releases = await listReleaseHistory();
    return Response.json({ available: releases !== null, releases: releases ?? [] }, { headers: { "Cache-Control": releases ? "public, max-age=60" : "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) { return apiError(error); }
}
