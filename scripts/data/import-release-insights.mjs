// Usage: node scripts/data/import-release-insights.mjs <insights directory from the private engine>
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

if (!process.argv[2]) throw new Error("An insights directory is required");
const source = resolve(process.argv[2]);
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const indexBytes = await readFile(join(source, "insights-index.json"));
const index = JSON.parse(indexBytes);
if (index.binding.contractVersion !== "release-insights@1.0.0") throw new Error("Unsupported insights contract");
const presentations = JSON.parse(await readFile("src/server/data-releases/generated/presentation-binding.json")).releases;
const release = presentations.find((entry) => entry.binding.releaseId === index.binding.releaseId);
if (!release || release.binding.releaseManifestHash !== index.binding.releaseManifestHash || release.binding.observationCount !== index.binding.observationCount || release.binding.entityCount !== index.binding.entityCount || !["release-insights-method@1.0.0", "release-insights-method@1.1.0", "release-insights-method@1.2.0"].includes(index.binding.methodologyVersion)) throw new Error("Insights do not match an imported release presentation");
const predecessor = presentations.find(entry => entry.binding.releaseId === index.binding.predecessorReleaseId && entry.binding.releaseManifestHash === index.binding.predecessorManifestHash);
if (!predecessor || indexBytes.length > 512_000 || !Array.isArray(index.artifacts) || index.artifacts.length !== 4 || new Set(index.artifacts.map(entry => entry.name)).size !== 4) throw new Error("Insights predecessor or artifact set rejected");
const files = new Map([["insights-index.json", indexBytes]]);
for (const descriptor of index.artifacts) {
  if (!/^insights-[a-z0-9-]+\.json$/.test(descriptor.name)) throw new Error("Unsafe insights artifact name");
  const bytes = await readFile(join(source, descriptor.name));
  if (bytes.length !== descriptor.byteLength || hash(bytes) !== descriptor.sha256 || bytes.length > 512_000) throw new Error(`Insights integrity or size mismatch: ${descriptor.name}`);
  const { binding } = JSON.parse(bytes);
  if (Object.keys(binding).length !== Object.keys(index.binding).length || Object.entries(index.binding).some(([key, value]) => binding[key] !== value)) throw new Error(`Insights payload binding mismatch: ${descriptor.name}`);
  files.set(descriptor.name, bytes);
}
const assetRoot = hash(indexBytes);
const target = join("public/release-insights", assetRoot);
await mkdir(target, { recursive: true });
for (const [name, bytes] of files) {
  try { await writeFile(join(target, name), bytes, { flag: "wx" }); }
  catch (error) { if (error.code !== "EEXIST" || hash(await readFile(join(target, name))) !== hash(bytes)) throw error; }
}
const catalogPath = "src/server/release-insights/generated/insights-binding.json";
const catalog = JSON.parse(await readFile(catalogPath).catch(() => '{"releases":[]}'));
const releases = [...catalog.releases.filter((entry) => entry.binding.releaseId !== index.binding.releaseId), { binding: index.binding, assetRoot, artifacts: index.artifacts }]
  .sort((a, b) => Number(a.binding.releaseId.split(":")[1]) - Number(b.binding.releaseId.split(":")[1]));
await writeFile(catalogPath, `${JSON.stringify({ releases })}\n`);
console.log(JSON.stringify({ releaseId: index.binding.releaseId, assetRoot, artifacts: files.size }));
