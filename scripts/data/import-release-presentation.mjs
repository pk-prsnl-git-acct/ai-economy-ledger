import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const source = resolve(process.argv[2] ?? "");
if (!process.argv[2]) throw new Error("A release bundle directory is required");
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const indexBytes = await readFile(join(source, "presentation/presentation-index.json"));
const index = JSON.parse(indexBytes);
const manifestBytes = await readFile(join(source, "release/manifest.json"));
const manifest = JSON.parse(manifestBytes);
if (hash(manifestBytes) !== index.binding.releaseManifestHash || manifest.releaseId !== index.binding.releaseId || manifest.inputSetHash !== index.binding.releaseInputSetHash) throw new Error("Presentation source release mismatch");
const indexHash = hash(indexBytes);
const target = join("public/release-presentation", indexHash);
const artifacts = new Map([["presentation-index.json", indexBytes]]);
for (const descriptor of index.artifacts) {
  if (!/^presentation-[a-z0-9-]+\.json$/.test(descriptor.name)) throw new Error("Unsafe presentation artifact path");
  const bytes = await readFile(join(source, "presentation", descriptor.name));
  if (bytes.length !== descriptor.byteLength || hash(bytes) !== descriptor.sha256 || bytes.length > 512_000) throw new Error(`Presentation integrity or size mismatch: ${descriptor.name}`);
  artifacts.set(descriptor.name, bytes);
}
await mkdir(target, { recursive: true });
for (const [name, bytes] of artifacts) {
  try { await writeFile(join(target, name), bytes, { flag: "wx" }); }
  catch (error) {
    if (error.code !== "EEXIST" || hash(await readFile(join(target, name))) !== hash(bytes)) throw error;
  }
}
const catalogPath = "src/server/data-releases/generated/presentation-binding.json";
const catalog = JSON.parse(await readFile(catalogPath));
const record = { binding: index.binding, indexHash, assetRoot: indexHash, effectiveAt: manifest.effectiveAt };
const releases = catalog.releases.filter((entry) => entry.binding.releaseId !== record.binding.releaseId);
releases.push(record);
releases.sort((a,b) => Number(a.binding.releaseId.split(":")[1]) - Number(b.binding.releaseId.split(":")[1]));
await writeFile(catalogPath, `${JSON.stringify({ releases })}\n`);
console.log(JSON.stringify({ releaseId: record.binding.releaseId, artifactCount: artifacts.size, indexHash }));
