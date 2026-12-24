import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import test from "node:test";

const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
let source = readFileSync("src/server/data-releases/presentation.ts", "utf8")
  .replace('import "server-only";', "")
  .replace(/import \{ getCloudflareContext \}[^;]+;/, "const { getCloudflareContext } = globalThis.__presentationTest;")
  .replace(/import bundled[^;]+;/, "const bundled = { releases: [] };")
  .replace(/import \{ getProductionReleaseTransport[^;]+;/, "const { ProductionReleaseTransportError } = globalThis.__presentationTest; const getProductionReleaseTransport = async () => globalThis.__presentationTest.transport;");
source = stripTypeScriptTypes(source);
let imports = 0;
async function harness(releaseNumber = 1, mutate = () => {}) {
  const id = `dataset-release:${releaseNumber}:${String(releaseNumber).repeat(20)}`;
  const manifestHash = String(releaseNumber).repeat(64);
  const inputSetHash = "a".repeat(64);
  const binding = { contractVersion: "release-presentation@1.0.0", releaseId: id, releaseManifestHash: manifestHash, releaseInputSetHash: inputSetHash, candidateId: `candidate-${releaseNumber}`, candidateManifestHash: "b".repeat(64), observationCount: 1, entityCount: 1 };
  const value = Buffer.from(JSON.stringify({ binding, payload: { value: releaseNumber } }));
  const indexBytes = Buffer.from(JSON.stringify({ binding, pageSize: 50, pages: [{ page: 1, path: "presentation-observations-001.json", start: 0, end: 1 }], artifacts: [{ name: "presentation-summary.json", byteLength: value.length, sha256: hash(value) }] }));
  const analyticsBytes = Buffer.from(JSON.stringify({ releaseId: id, releaseManifestHash: manifestHash, descriptors: [{ name: "presentation-index.json", byteLength: indexBytes.length, sha256: hash(indexBytes) }] }));
  const values = { "analytics/analytics-manifest.json": analyticsBytes, "analytics/presentation-index.json": indexBytes, "analytics/presentation-summary.json": value };
  mutate(values, binding);
  const transport = {
    manifest: async () => ({ index: { releaseId: id, manifestHash }, manifest: { inputSetHash, effectiveAt: "2026-12-24T00:00:00.000Z" } }),
    artifact: async (name) => ({ releaseId: id, bytes: values[name], hash: hash(values[name]) })
  };
  globalThis.__presentationTest = { transport, getProductionReleaseTransport: async () => transport, getCloudflareContext: async () => { throw new Error("No assets"); }, ProductionReleaseTransportError: Error };
  const reader = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}#${++imports}`);
  return reader;
}

test("a compatible successor renders through the same reader without a fixed hash", async () => {
  const reader = await harness(1);
  const first = await reader.getActivePresentation();
  assert.deepEqual(await reader.readPresentationArtifact(first, "presentation-summary.json"), { value: 1 });
  await harness(2);
  const successor = await reader.getActivePresentation();
  assert.equal(successor.index.binding.releaseId, `dataset-release:2:${"2".repeat(20)}`);
  assert.deepEqual(await reader.readPresentationArtifact(successor, "presentation-summary.json"), { value: 2 });
  await harness(1);
  const rollback = await reader.getActivePresentation();
  assert.deepEqual(await reader.readPresentationArtifact(rollback, "presentation-summary.json"), { value: 1 });
});

test("missing presentation is explicit and hash or binding mismatch is rejected", async () => {
  const missing = await harness(1, (values) => {
    const doc = JSON.parse(values["analytics/analytics-manifest.json"]); doc.descriptors = []; values["analytics/analytics-manifest.json"] = Buffer.from(JSON.stringify(doc));
  });
  assert.equal(await missing.getActivePresentation(), null);
  const corrupt = await harness(1, (values) => { values["analytics/presentation-index.json"] = Buffer.from("{}"); });
  await assert.rejects(() => corrupt.getActivePresentation(), /index integrity/);
  const badPayload = await harness(1, (values) => { values["analytics/presentation-summary.json"] = Buffer.from("{}"); });
  const active = await badPayload.getActivePresentation();
  await assert.rejects(() => badPayload.readPresentationArtifact(active, "presentation-summary.json"), /artifact integrity/);
});
