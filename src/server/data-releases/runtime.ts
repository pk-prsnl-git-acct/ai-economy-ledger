import "server-only";

import { createHash } from "node:crypto";

import {
  correctionFeedHash as embeddedCorrectionFeedHash,
  currentReleaseId as embeddedCurrentReleaseId,
  getArtifact as getEmbeddedArtifact,
  getCorrections as getEmbeddedCorrections,
  getCoverage as getEmbeddedCoverage,
  getReleaseManifest as getEmbeddedManifest,
  getReleaseRecords as getEmbeddedRecords,
  getRevisions as getEmbeddedRevisions,
  getSources as getEmbeddedSources,
  listReleases as listEmbeddedReleases,
  releaseIndexHash as embeddedReleaseIndexHash,
} from "./contract";
import type { CoverageReport, PublicRecord, ReleaseManifest, SourceManifestEntry } from "./contract";
import { getProductionReleaseTransport } from "./production-transport";

export type { CoverageReport, PublicRecord, ReleaseManifest, SourceManifestEntry } from "./contract";

function sha256(value: Buffer | string) {
  return createHash("sha256").update(value).digest("hex");
}

function parse<T>(bytes: Buffer, name: string): T {
  try { return JSON.parse(bytes.toString("utf8")) as T; }
  catch { throw new Error(`Production release transport rejected malformed ${name}`); }
}

// Cloudflare may preserve an encoded dynamic path segment. Normalize once at the
// public runtime boundary so every release-scoped surface compares the same ID.
export function normalizeReleaseId(releaseId: string) {
  try {
    return decodeURIComponent(releaseId);
  } catch {
    throw new Error("Unknown production release");
  }
}

export async function listReleases() {
  const transport = await getProductionReleaseTransport();
  if (!transport) return listEmbeddedReleases();
  const { index, manifest } = await transport.manifest();
  return [{
    releaseId: index.releaseId,
    status: index.status,
    effectiveAt: manifest.effectiveAt,
    manifestHash: index.manifestHash,
    laneCounts: manifest.laneCounts,
    publicationEnabled: true,
  }];
}

// Null means the connected private service cannot list history yet. The active release is unaffected.
export async function listReleaseHistory() {
  const transport = await getProductionReleaseTransport();
  return transport ? transport.history() : null;
}

export async function currentReleaseId() {
  const transport = await getProductionReleaseTransport();
  return transport ? (await transport.index()).releaseId : embeddedCurrentReleaseId();
}

export async function getReleaseManifest(releaseId: string): Promise<ReleaseManifest> {
  const normalizedReleaseId = normalizeReleaseId(releaseId);
  const transport = await getProductionReleaseTransport();
  if (!transport) return getEmbeddedManifest(normalizedReleaseId);
  const result = await transport.manifest();
  if (result.index.releaseId !== normalizedReleaseId) return parse<ReleaseManifest>((await transport.historicalArtifact(normalizedReleaseId, "manifest.json")).bytes, "manifest.json");
  return result.manifest;
}

export async function getReleaseRecords(releaseId: string, lane: "latest_source_attributed" | "verified") {
  const normalizedReleaseId = normalizeReleaseId(releaseId);
  const transport = await getProductionReleaseTransport();
  if (!transport) return getEmbeddedRecords(normalizedReleaseId, lane);
  const name = lane === "verified" ? "records-verified.json" : "records-latest-source-attributed.json";
  const artifact = (await transport.index()).releaseId !== normalizedReleaseId ? await transport.historicalArtifact(normalizedReleaseId, name) : await transport.verifiedArtifact(name);
  const result = parse<{ schemaVersion: string; releaseId: string; records: PublicRecord[] }>(artifact.bytes, name);
  if (result.releaseId !== normalizedReleaseId || result.records.some((record) => record.sampleData || !record.visibilityEligible || (lane === "verified" && !record.verifiedLaneEligible))) throw new Error("Unsafe production release membership");
  return result;
}

export async function getCoverage(releaseId?: string): Promise<CoverageReport> {
  const normalizedReleaseId = releaseId ? normalizeReleaseId(releaseId) : undefined;
  const transport = await getProductionReleaseTransport();
  if (!transport) return getEmbeddedCoverage(normalizedReleaseId);
  const current = await transport.index();
  if (normalizedReleaseId && current.releaseId !== normalizedReleaseId) return parse<CoverageReport>((await transport.historicalArtifact(normalizedReleaseId, "coverage.json")).bytes, "coverage.json");
  return parse((await transport.verifiedArtifact("coverage.json")).bytes, "coverage.json");
}

export async function getSources(releaseId?: string) {
  const normalizedReleaseId = releaseId ? normalizeReleaseId(releaseId) : undefined;
  const transport = await getProductionReleaseTransport();
  if (!transport) return getEmbeddedSources(normalizedReleaseId);
  const current = await transport.index();
  if (normalizedReleaseId && current.releaseId !== normalizedReleaseId) return parse<{ schemaVersion: string; releaseId: string; sources: SourceManifestEntry[] }>((await transport.historicalArtifact(normalizedReleaseId, "sources.json")).bytes, "sources.json");
  return parse<{ schemaVersion: string; releaseId: string; sources: SourceManifestEntry[] }>((await transport.verifiedArtifact("sources.json")).bytes, "sources.json");
}

export async function getRevisions(releaseId?: string) {
  const normalizedReleaseId = releaseId ? normalizeReleaseId(releaseId) : undefined;
  const transport = await getProductionReleaseTransport();
  if (!transport) return getEmbeddedRevisions(normalizedReleaseId);
  const current = await transport.index();
  if (normalizedReleaseId && current.releaseId !== normalizedReleaseId) return parse<{ releaseId: string; revisions: Array<Record<string, unknown>> }>((await transport.historicalArtifact(normalizedReleaseId, "revisions.json")).bytes, "revisions.json");
  return parse<{ releaseId: string; revisions: Array<Record<string, unknown>> }>((await transport.verifiedArtifact("revisions.json")).bytes, "revisions.json");
}

export async function getCorrections({ after, limit = 100, releaseId }: { after?: string | null; limit?: number; releaseId?: string } = {}) {
  const transport = await getProductionReleaseTransport();
  if (!transport) return getEmbeddedCorrections({ after, limit });
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) throw new Error("Invalid correction limit");
  if (after && !/^\d{12}$/.test(after)) throw new Error("Invalid correction cursor");
  const normalized = releaseId ? normalizeReleaseId(releaseId) : null;
  const artifact = normalized && (await transport.index()).releaseId !== normalized ? await transport.historicalArtifact(normalized, "corrections.json") : await transport.verifiedArtifact("corrections.json");
  const feed = parse<{ schemaVersion: string; releaseId: string; corrections: Array<{ feedCursor: string } & Record<string, unknown>> }>(artifact.bytes, "corrections.json");
  const corrections = feed.corrections.filter((entry) => !after || entry.feedCursor > after).slice(0, limit);
  return { ...feed, corrections, nextCursor: corrections.length === limit ? corrections.at(-1)?.feedCursor ?? null : null };
}

export async function getArtifact(releaseId: string, name: string) {
  const normalizedReleaseId = normalizeReleaseId(releaseId);
  const transport = await getProductionReleaseTransport();
  if (!transport) return getEmbeddedArtifact(normalizedReleaseId, name);
  if ((await transport.index()).releaseId !== normalizedReleaseId) return transport.historicalArtifact(normalizedReleaseId, name);
  return transport.verifiedArtifact(name);
}

export async function releaseIndexHash() {
  const transport = await getProductionReleaseTransport();
  if (!transport) return embeddedReleaseIndexHash();
  return sha256(JSON.stringify(await listReleases()));
}

export async function correctionFeedHash({ after, limit }: { after: string | null; limit: number }) {
  const transport = await getProductionReleaseTransport();
  if (!transport) return embeddedCorrectionFeedHash({ after, limit });
  const artifact = await transport.verifiedArtifact("corrections.json");
  return sha256(Buffer.concat([artifact.bytes, Buffer.from(`\n${JSON.stringify({ after, limit })}`)]));
}
