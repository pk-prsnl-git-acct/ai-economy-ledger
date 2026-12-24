import "server-only";

import { createHash } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";

import { getActivePresentation } from "@/src/server/data-releases/presentation";
import { ProductionReleaseTransportError, type ProductionReleaseTransport } from "@/src/server/data-releases/production-transport";
import disclosureCatalog from "./generated/capex-disclosure-binding.json";
import insightsCatalog from "./generated/insights-binding.json";

export type MetricKey = "revenue" | "capital_expenditure" | "research_and_development";
export type Growth =
  | { status: "available"; method: string; percent: number; fiscalYear: number | string; fiscalPeriod: string; currentValue: string; priorValue: string; currentPeriodEnd: string; priorPeriodEnd: string; componentObservationIds: string[] }
  | { status: "unavailable"; reason: string; currentPeriodEnd?: string; priorPeriodEnd?: string };
export type CompanyGrowth = { entityKey: string; displayName: string; metrics: Record<MetricKey, Record<"annualYoY" | "quarterYoY" | "ytdYoY" | "quarterQoQ", Growth>> };
export type ChangeRow = { entityKey: string; displayName: string; metricKey: MetricKey; periodClass: string; fiscalYear: number | string; fiscalPeriod: string; periodEnd: string; value: string; previousValue?: string; filingDate: string; form: string; sourceUrl: string; observationId: string };
export type ReleaseChange = {
  counts: { added: number; removed: number; valueChanged: number; attributeChanged: number; evidenceOnlyChanged: number; unchanged: number; previousTotal: number; currentTotal: number };
  companiesAdded: string[]; companiesRemoved: string[]; added: ChangeRow[]; removed: ChangeRow[]; valueChanged: ChangeRow[]; attributeChanged: ChangeRow[];
  corrections?: Array<{ correctionId: string; eventType: string; reasonCode: string; publicExplanation: string; effectiveAt: string; stableRecordId: string; firstAffectedReleaseId: string; correctingReleaseId: string }>;
};
export type CycleCompany = { entityKey: string; displayName: string; status: string; reason?: string; value?: string; anchorPeriodEnd?: string; method?: string; componentObservationIds?: string[]; componentTerms?: Array<{ observationId: string; coefficient: number }>; priorValue: string | null; percent: number | null; series: Array<string | null> };
export type CycleMetric = {
  matchedCompanyCount: number; total: string | null; priorTotal: string | null; percent: number | null; topFiveSharePercent: number | null;
  missing: Array<{ entityKey: string; displayName: string; reason: string }>; panelCompanyKeys: string[];
  series: Array<{ quarter: string; total: string | null; companyCount: number }>; companies: CycleCompany[];
};
export type CycleStory = { status: "available"; method: string; window: string; priorWindow: string; companyCount: number; trackedCompanyCount: number; companies: Array<{ entityKey: string; displayName: string; periodEnd: string; priorPeriodEnd: string; capital: string; priorCapital: string; revenue: string; priorRevenue: string }>; excluded: Array<{ entityKey: string; displayName: string }>; capital: { current: string; prior: string; change: string; percent: number }; revenue: { current: string; prior: string; change: string; percent: number }; concentration: { topFiveSharePercent: number; otherValue: string; leaders: Array<{ entityKey: string; displayName: string; value: string; sharePercent: number }> } };
export type LatestCycle = { quarters: string[]; latestCycle: { window: string; minimumCoverage: number; trackedCompanyCount: number; metrics: Record<MetricKey, CycleMetric>; story?: CycleStory | { status: "unavailable"; reason: string } } };
type ExplorerTuple = [number, number, number, number, string, string, string, string, string, string, string, string, string];
export type ExplorerArtifact = { companies: Array<{ entityKey: string; displayName: string; cik: string }>; metrics: MetricKey[]; periodClasses: string[]; rows: ExplorerTuple[] };
type InsightsBinding = { contractVersion: string; methodologyVersion: string; releaseId: string; releaseManifestHash: string; predecessorReleaseId: string; predecessorManifestHash: string; observationCount: number; entityCount: number };
export type ActiveInsights = { binding: InsightsBinding; assetRoot: string | null; artifacts: Array<{ name: string; byteLength: number; sha256: string }>; effectiveAt: string; transport: ProductionReleaseTransport | null };
export type DisclosureClaim = {
  claimId: string; entityKey: string; displayName: string; cycle: "latest" | "prior"; fiscalLabel: string; periodStart: string; periodEnd: string;
  claimType: "reported_actual" | "management_guidance" | "lease_commitment_not_started"; measurement: string; value: string | null; low: string | null; high: string | null;
  approximate: boolean; lowerBoundOnly: boolean; horizon: string | null; sourceKey: string; locator: string; note: string | null; reviewState: string;
};
export type DisclosurePackage = {
  reviewState: "human_reviewed" | "review_pending"; extractedAt: string; methodologyVersion: string; claims: DisclosureClaim[];
  sources: Record<string, { title: string; publisher: string; url: string; publishedDate: string; sourceTier: string }>;
  quantifiedAiShare: Array<{ entityKey: string; state: string; reviewedSourceKeys: string[]; reviewState: string }>;
};

const hash = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
const cache = new Map<string, Promise<unknown>>();
const maximumBytes = 512_000;
const requiredNames = ["insights-change.json", "insights-cycle.json", "insights-explorer.json", "insights-growth.json"];
function reject(message: string): never { throw new ProductionReleaseTransportError(`insights ${message}`); }
const sameBinding = (left: InsightsBinding, right: InsightsBinding) => Object.keys(left).length === Object.keys(right).length && Object.entries(right).every(([key, value]) => left[key as keyof InsightsBinding] === value);

async function assetBytes(path: string) {
  try {
    const { env } = await getCloudflareContext({ async: true });
    if (env.ASSETS) {
      const response = await env.ASSETS.fetch(new Request(`https://assets.local/${path}`));
      if (!response.ok) throw new Error("Release insights asset unavailable");
      return Buffer.from(await response.arrayBuffer());
    }
  } catch (error) {
    if (process.env.RELEASE_TRANSPORT_MODE === "production") throw error;
  }
  const { readFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  return readFile(join(process.cwd(), "public", path));
}

// Returns null when the active release has no matching insights, so pages never show another release's analysis.
// Pass the release the page already read: if a new release went live in between, the page omits insights instead of mixing two.
export async function getActiveInsights(pageReleaseId?: string): Promise<ActiveInsights | null> {
  const active = await getActivePresentation();
  if (!active || (pageReleaseId && active.index.binding.releaseId !== pageReleaseId)) return null;
  const { releaseId, releaseManifestHash, observationCount, entityCount } = active.index.binding;
  let bytes: Buffer | null = null;
  let assetRoot: string | null = null;
  let transport = active.transport;
  if (transport) {
    const analytics = await transport.artifact("analytics/analytics-manifest.json");
    const manifest = JSON.parse(analytics.bytes.toString("utf8")) as { releaseId: string; releaseManifestHash: string; descriptors: Array<{ name: string; byteLength: number; sha256: string }> };
    if (analytics.releaseId !== releaseId || manifest.releaseId !== releaseId || manifest.releaseManifestHash !== releaseManifestHash) reject("analytics binding mismatch");
    const descriptor = manifest.descriptors.find(item => item.name === "insights-index.json");
    if (descriptor) {
      if (!Number.isSafeInteger(descriptor.byteLength) || descriptor.byteLength < 1 || descriptor.byteLength > maximumBytes) reject("index size rejected");
      const index = await transport.artifact("analytics/insights-index.json");
      if (index.releaseId !== releaseId || index.bytes.length !== descriptor.byteLength || index.hash !== descriptor.sha256) reject("index integrity mismatch");
      bytes = index.bytes;
    }
  }
  if (!bytes) {
    const entry = insightsCatalog.releases.find(item => item.binding.releaseId === releaseId && item.binding.releaseManifestHash === releaseManifestHash);
    if (!entry) return null;
    if (!/^[a-f0-9]{64}$/.test(entry.assetRoot)) reject("asset root rejected");
    assetRoot = entry.assetRoot;
    transport = null;
    bytes = await assetBytes(`release-insights/${assetRoot}/insights-index.json`);
    if (bytes.length > maximumBytes || hash(bytes) !== assetRoot) reject("bundled index integrity mismatch");
  }
  const index = JSON.parse(bytes.toString("utf8")) as Pick<ActiveInsights, "binding" | "artifacts">;
  const binding = index.binding;
  if (binding.contractVersion !== "release-insights@1.0.0" || !["release-insights-method@1.0.0", "release-insights-method@1.1.0", "release-insights-method@1.2.0"].includes(binding.methodologyVersion) || binding.releaseId !== releaseId || binding.releaseManifestHash !== releaseManifestHash || binding.observationCount !== observationCount || binding.entityCount !== entityCount || !/^[a-f0-9]{64}$/.test(binding.predecessorManifestHash) || !/^dataset-release:[1-9]\d*:[a-f0-9]{20}$/.test(binding.predecessorReleaseId) || Number(binding.predecessorReleaseId.split(":")[1]) >= Number(releaseId.split(":")[1])) reject("index binding mismatch");
  if (!Array.isArray(index.artifacts) || index.artifacts.length !== requiredNames.length || new Set(index.artifacts.map(item => item.name)).size !== requiredNames.length || index.artifacts.some(item => !requiredNames.includes(item.name) || !Number.isSafeInteger(item.byteLength) || item.byteLength < 1 || item.byteLength > maximumBytes || !/^[a-f0-9]{64}$/.test(item.sha256))) reject("artifact descriptors rejected");
  return { ...index, assetRoot, transport, effectiveAt: active.effectiveAt };
}

async function readInsight<T>(active: ActiveInsights, name: string): Promise<T> {
  const descriptor = active.artifacts.find((entry) => entry.name === name);
  if (!descriptor || !requiredNames.includes(name) || (!active.transport && !/^[a-f0-9]{64}$/.test(active.assetRoot ?? ""))) reject("artifact rejected");
  const cacheKey = `${active.binding.releaseManifestHash}:${descriptor.sha256}:${name}`;
  const existing = cache.get(cacheKey);
  if (existing) return existing as Promise<T>;
  const pending = (async () => {
    const remote = active.transport ? await active.transport.artifact(`analytics/${name}`) : null;
    if (remote && remote.releaseId !== active.binding.releaseId) reject("artifact release mismatch");
    const bytes = remote?.bytes ?? await assetBytes(`release-insights/${active.assetRoot}/${name}`);
    if (bytes.length > maximumBytes || bytes.length !== descriptor.byteLength || hash(bytes) !== descriptor.sha256) reject("artifact integrity mismatch");
    const parsed = JSON.parse(bytes.toString("utf8")) as { binding: InsightsBinding; payload: T };
    if (!sameBinding(parsed.binding, active.binding)) reject("artifact binding mismatch");
    return parsed.payload;
  })();
  if (cache.size >= 16) cache.delete(cache.keys().next().value!);
  cache.set(cacheKey, pending);
  try { return await pending; }
  catch (error) { cache.delete(cacheKey); throw error; }
}

export const readReleaseChange = (active: ActiveInsights) => readInsight<ReleaseChange>(active, "insights-change.json");
export const readLatestCycle = (active: ActiveInsights) => readInsight<LatestCycle>(active, "insights-cycle.json");
export const readExplorer = (active: ActiveInsights) => readInsight<ExplorerArtifact>(active, "insights-explorer.json");
export const readGrowth = async (active: ActiveInsights) => (await readInsight<{ companies: CompanyGrowth[] }>(active, "insights-growth.json")).companies;

// Published packages are fully human reviewed. Drafts load only from a local file, and never in production.
export async function getCapexDisclosures(pageReleaseId?: string): Promise<DisclosurePackage | null> {
  const active = await getActivePresentation();
  if (!active || (pageReleaseId && active.index.binding.releaseId !== pageReleaseId)) return null;
  const matches = (binding: { releaseId: string; releaseManifestHash: string }) => binding.releaseId === active.index.binding.releaseId && binding.releaseManifestHash === active.index.binding.releaseManifestHash;
  const entry = (disclosureCatalog.releases as Array<{ binding: { releaseId: string; releaseManifestHash: string }; sha256: string; byteLength: number }>).find((item) => matches(item.binding));
  if (entry && /^[a-f0-9]{64}$/.test(entry.sha256)) {
    const bytes = await assetBytes(`capex-disclosures/${entry.sha256}.json`);
    if (bytes.length !== entry.byteLength || hash(bytes) !== entry.sha256) throw new Error("Disclosure package integrity mismatch");
    const { binding, payload } = JSON.parse(bytes.toString("utf8")) as { binding: { contractVersion: string; releaseId: string; releaseManifestHash: string }; payload: DisclosurePackage };
    if (!matches(binding) || binding.contractVersion !== "capex-disclosure-pilot@1.0.0") reject("disclosure binding mismatch");
    if (payload.reviewState !== "human_reviewed" || !payload.claims.length || payload.claims.some((claim) => claim.reviewState !== "approved") || payload.quantifiedAiShare.length !== 5 || payload.quantifiedAiShare.some(share => share.reviewState !== "approved")) throw new Error("Disclosure package is not human reviewed");
    return payload;
  }
  const previewPath = process.env.CAPEX_DISCLOSURE_PREVIEW_PATH;
  if (process.env.NODE_ENV !== "development" || active.transport || !previewPath) return null;
  const { readFile } = await import("node:fs/promises");
  const draft = JSON.parse(await readFile(previewPath, "utf8")) as { binding: { releaseId: string; releaseManifestHash: string }; payload: DisclosurePackage };
  return matches(draft.binding) ? draft.payload : null;
}
