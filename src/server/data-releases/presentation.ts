import "server-only";

import { createHash } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";

import bundled from "./generated/presentation-binding.json";
import { getProductionReleaseTransport, ProductionReleaseTransportError, type ProductionReleaseTransport } from "./production-transport";

type Binding = {
  contractVersion: string;
  releaseId: string;
  releaseManifestHash: string;
  releaseInputSetHash: string;
  candidateId: string;
  candidateManifestHash: string;
  observationCount: number;
  entityCount: number;
};
type Descriptor = { name: string; byteLength: number; sha256: string };
type PresentationIndex = {
  binding: Binding;
  pageSize: number;
  pages: Array<{ page: number; path: string; start: number; end: number }>;
  artifacts: Descriptor[];
};
export type ActivePresentation = { index: PresentationIndex; transport: ProductionReleaseTransport | null; assetRoot: string | null; effectiveAt: string };
type BundledRelease = { binding: Binding; indexHash: string; assetRoot: string; effectiveAt: string };
const bundledReleases = bundled.releases as BundledRelease[];
const cache = new Map<string, Promise<unknown>>();
const hash = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
const safeName = /^presentation-[a-z0-9-]+\.json$/;
function reject(reason: string): never { throw new ProductionReleaseTransportError(`presentation ${reason}`); }

async function localBytes(name: string, assetRoot: string) {
  if (!/^[a-f0-9]{64}$/.test(assetRoot) || !safeName.test(name)) reject("unsafe asset name");
  try {
    const { env } = await getCloudflareContext({ async: true });
    if (env.ASSETS) {
      const response = await env.ASSETS.fetch(new Request(`https://assets.local/release-presentation/${assetRoot}/${name}`));
      if (!response.ok) reject("bundled asset unavailable");
      return Buffer.from(await response.arrayBuffer());
    }
  } catch (error) {
    if (process.env.RELEASE_TRANSPORT_MODE === "production") throw error;
  }
  const { readFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  return readFile(join(process.cwd(), "public/release-presentation", assetRoot, name));
}

async function previewRelease() {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const values = env as unknown as Record<string, string | undefined>;
    return values.RELEASE_TRANSPORT_MODE !== "production" && values.RELEASE_PRESENTATION_PREVIEW_ENABLED === "true" ? values.RELEASE_PRESENTATION_PREVIEW_RELEASE_ID ?? "latest" : null;
  } catch {
    return process.env.RELEASE_TRANSPORT_MODE !== "production" && process.env.RELEASE_PRESENTATION_PREVIEW_ENABLED === "true" ? process.env.RELEASE_PRESENTATION_PREVIEW_RELEASE_ID ?? "latest" : null;
  }
}

export async function getActivePresentation(): Promise<ActivePresentation | null> {
  const transport = await getProductionReleaseTransport();
  let bytes: Buffer;
  let expected: { releaseId: string; manifestHash: string; inputSetHash: string };
  let assetRoot: string | null = null;
  let effectiveAt: string;
  if (transport) {
    const { index, manifest } = await transport.manifest();
    effectiveAt = manifest.effectiveAt;
    expected = { releaseId: index.releaseId, manifestHash: index.manifestHash, inputSetHash: manifest.inputSetHash };
    const analytics = await transport.artifact("analytics/analytics-manifest.json");
    const analyticsManifest = JSON.parse(analytics.bytes.toString("utf8")) as { releaseId: string; releaseManifestHash: string; descriptors: Descriptor[] };
    if (analytics.releaseId !== expected.releaseId || analyticsManifest.releaseId !== expected.releaseId || analyticsManifest.releaseManifestHash !== expected.manifestHash) reject("analytics release mismatch");
    const descriptor = analyticsManifest.descriptors.find((entry) => entry.name === "presentation-index.json");
    if (descriptor) {
      const result = await transport.artifact("analytics/presentation-index.json");
      if (result.releaseId !== expected.releaseId || result.bytes.length !== descriptor.byteLength || result.hash !== descriptor.sha256) reject("index integrity mismatch");
      bytes = result.bytes;
    } else {
      const bundle = bundledReleases.find((entry) => entry.binding.releaseId === expected.releaseId && entry.binding.releaseManifestHash === expected.manifestHash);
      if (!bundle) return null;
      assetRoot = bundle.assetRoot;
      bytes = await localBytes("presentation-index.json", assetRoot);
      if (hash(bytes) !== bundle.indexHash) reject("bundled index integrity mismatch");

    }
  } else {
    const selected = await previewRelease();
    if (!selected) return null;
    const bundle = selected === "latest" ? bundledReleases.at(-1) : bundledReleases.find((entry) => entry.binding.releaseId === selected);
    if (!bundle) return null;
    assetRoot = bundle.assetRoot;
    effectiveAt = bundle.effectiveAt;
    expected = { releaseId: bundle.binding.releaseId, manifestHash: bundle.binding.releaseManifestHash, inputSetHash: bundle.binding.releaseInputSetHash };
    bytes = await localBytes("presentation-index.json", assetRoot);
    if (hash(bytes) !== bundle.indexHash) reject("preview index integrity mismatch");

  }
  const index = JSON.parse(bytes.toString("utf8")) as PresentationIndex;
  if (index.binding.contractVersion !== "release-presentation@1.0.0" || index.binding.releaseId !== expected.releaseId || index.binding.releaseManifestHash !== expected.manifestHash || index.binding.releaseInputSetHash !== expected.inputSetHash) reject("release binding mismatch");
  if (!Number.isSafeInteger(index.binding.observationCount) || index.binding.observationCount < 1 || index.pageSize !== 50 || index.pages.length !== Math.ceil(index.binding.observationCount / index.pageSize)) reject("pagination mismatch");
  if (new Set(index.artifacts.map((entry) => entry.name)).size !== index.artifacts.length || index.artifacts.some((entry) => !safeName.test(entry.name) || entry.byteLength > 512_000 || !/^[a-f0-9]{64}$/.test(entry.sha256))) reject("invalid artifact descriptors");
  return { index, transport, assetRoot, effectiveAt };
}

export async function readPresentationArtifact<T>(active: ActivePresentation, name: string): Promise<T> {
  const descriptor = active.index.artifacts.find((entry) => entry.name === name);
  if (!descriptor) reject("artifact absent from index");
  const key = `${active.index.binding.releaseManifestHash}:${descriptor.sha256}:${name}`;
  const existing = cache.get(key);
  if (existing) return existing as Promise<T>;
  const pending = (async () => {
    const bytes = active.assetRoot ? await localBytes(name, active.assetRoot) : (await active.transport!.artifact(`analytics/${name}`)).bytes;
    if (bytes.length !== descriptor.byteLength || hash(bytes) !== descriptor.sha256) reject("artifact integrity mismatch");
    const value = JSON.parse(bytes.toString("utf8")) as { binding: Binding; payload: T };
    if (JSON.stringify(value.binding) !== JSON.stringify(active.index.binding)) reject("artifact binding mismatch");
    return value.payload;
  })();
  if (cache.size >= 64) cache.delete(cache.keys().next().value!);
  cache.set(key, pending);
  try { return await pending; }
  catch (error) { cache.delete(key); throw error; }
}
