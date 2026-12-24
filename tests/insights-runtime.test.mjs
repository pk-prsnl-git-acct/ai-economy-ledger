import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import test from "node:test";

const hash = bytes => createHash("sha256").update(bytes).digest("hex");
let source = readFileSync("src/server/release-insights/reader.ts", "utf8")
  .replace('import "server-only";', "")
  .replace(/import \{ getCloudflareContext \}[^;]+;/, "const { getCloudflareContext } = globalThis.__insightsTest;")
  .replace(/import \{ getActivePresentation \}[^;]+;/, "const getActivePresentation = async () => globalThis.__insightsTest.active;")
  .replace(/import \{ ProductionReleaseTransportError[^;]+;/, "const { ProductionReleaseTransportError } = globalThis.__insightsTest;")
  .replace(/import disclosureCatalog[^;]+;/, "const disclosureCatalog = { releases: [] };")
  .replace(/import insightsCatalog[^;]+;/, "const insightsCatalog = { releases: [] };");
source = stripTypeScriptTypes(source);
let imports = 0;
function fixture(sequence, mutate = () => {}) {
  const releaseId = `dataset-release:${sequence}:${"a".repeat(20)}`, releaseManifestHash = `${sequence}`.padStart(64, "0");
  const binding = { contractVersion: "release-insights@1.0.0", methodologyVersion: "release-insights-method@1.0.0", releaseId, releaseManifestHash, predecessorReleaseId: `dataset-release:${sequence - 1}:${"b".repeat(20)}`, predecessorManifestHash: "c".repeat(64), observationCount: 1, entityCount: 1 };
  const values = {};
  const artifacts = ["change", "cycle", "explorer", "growth"].map(view => {
    const name = `insights-${view}.json`;
    values[`analytics/${name}`] = Buffer.from(JSON.stringify({ binding, payload: { value: sequence } }));
    return { name, byteLength: values[`analytics/${name}`].length, sha256: hash(values[`analytics/${name}`]) };
  });
  const index = Buffer.from(JSON.stringify({ binding, artifacts }));
  values["analytics/insights-index.json"] = index;
  values["analytics/analytics-manifest.json"] = Buffer.from(JSON.stringify({ releaseId, releaseManifestHash, descriptors: [{ name: "insights-index.json", byteLength: index.length, sha256: hash(index) }] }));
  mutate(values, binding);
  const transport = { artifact: async name => ({ bytes: values[name], hash: hash(values[name]), releaseId }) };
  return { index: { binding }, transport, effectiveAt: "2026-12-24T00:00:00Z" };
}
async function harness(active) {
  globalThis.__insightsTest = { active, ProductionReleaseTransportError: Error, getCloudflareContext: async () => { throw new Error("No assets"); } };
  return import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}#${++imports}`);
}

test("the same insights reader supports an advertised successor and rollback without imports", async () => {
  const reader = await harness(fixture(12));
  assert.deepEqual(await reader.readReleaseChange(await reader.getActiveInsights()), { value: 12 });
  globalThis.__insightsTest.active = fixture(13);
  assert.deepEqual(await reader.readReleaseChange(await reader.getActiveInsights()), { value: 13 });
  assert.equal(await reader.getActiveInsights(`dataset-release:12:${"a".repeat(20)}`), null);
  globalThis.__insightsTest.active = fixture(12);
  assert.deepEqual(await reader.readReleaseChange(await reader.getActiveInsights()), { value: 12 });
});

test("advertised insight corruption fails closed instead of falling back", async () => {
  const reader = await harness(fixture(12, values => { values["analytics/insights-index.json"] = Buffer.from("{}"); }));
  await assert.rejects(reader.getActiveInsights(), /index integrity/);
  const payload = await harness(fixture(12, values => { values["analytics/insights-change.json"] = Buffer.from("{}"); }));
  await assert.rejects(payload.readReleaseChange(await payload.getActiveInsights()), /artifact integrity/);
});

test("all historical runtime readers use the requested published release", async () => {
  let runtimeSource = stripTypeScriptTypes(readFileSync("src/server/data-releases/runtime.ts", "utf8").replace('import "server-only";', ""));
  runtimeSource = runtimeSource.replace(/import\s+[\s\S]*?\sfrom\s+["'][^"']+["'];\s*/g, "");
  const earlier = `dataset-release:11:${"b".repeat(20)}`, current = `dataset-release:12:${"a".repeat(20)}`;
  const values = { "manifest.json": { releaseId: earlier }, "records-latest-source-attributed.json": { releaseId: earlier, records: [] }, "coverage.json": { releaseId: earlier, cells: [] }, "sources.json": { releaseId: earlier, sources: [] }, "revisions.json": { releaseId: earlier, revisions: [] }, "corrections.json": { releaseId: earlier, corrections: [] } };
  globalThis.__historyRuntimeTest = {
    index: async () => ({ releaseId: current }), manifest: async () => ({ index: { releaseId: current }, manifest: { releaseId: current } }),
    historicalArtifact: async (releaseId, name) => { assert.equal(releaseId, earlier); return { bytes: Buffer.from(JSON.stringify(values[name])) }; }
  };
  const runtime = await import(`data:text/javascript;base64,${Buffer.from('import {createHash} from "node:crypto"; const getProductionReleaseTransport = async () => globalThis.__historyRuntimeTest;\n' + runtimeSource).toString("base64")}`);
  for (const method of ["getReleaseManifest", "getReleaseRecords", "getCoverage", "getSources", "getRevisions"]) assert.equal((await runtime[method](earlier, "latest_source_attributed")).releaseId, earlier);
  assert.equal((await runtime.getCorrections({ releaseId: earlier })).releaseId, earlier);
});
