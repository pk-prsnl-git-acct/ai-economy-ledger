// Usage: node scripts/data/import-capex-disclosures.mjs <package built by the private engine in publish mode>
// Refuses anything a person has not finished reviewing.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

if (!process.argv[2]) throw new Error("A disclosure package is required");
const bytes = await readFile(process.argv[2]);
const { binding, payload } = JSON.parse(bytes);
if (binding.contractVersion !== "capex-disclosure-pilot@1.0.0" || bytes.length > 512_000) throw new Error("Unsupported disclosure package");
if (payload.reviewState !== "human_reviewed" || !payload.claims.length || payload.claims.some((claim) => claim.reviewState !== "approved") || !Array.isArray(payload.quantifiedAiShare) || payload.quantifiedAiShare.length !== 5 || payload.quantifiedAiShare.some(share => share.reviewState !== "approved")) throw new Error("Disclosure package is not fully human reviewed");
const presentations = JSON.parse(await readFile("src/server/data-releases/generated/presentation-binding.json")).releases;
if (!presentations.some((entry) => entry.binding.releaseId === binding.releaseId && entry.binding.releaseManifestHash === binding.releaseManifestHash)) throw new Error("Disclosure package does not match an imported release");
const sha256 = createHash("sha256").update(bytes).digest("hex");
await mkdir("public/capex-disclosures", { recursive: true });
await writeFile(`public/capex-disclosures/${sha256}.json`, bytes);
const catalogPath = "src/server/release-insights/generated/capex-disclosure-binding.json";
const catalog = JSON.parse(await readFile(catalogPath));
const releases = [...catalog.releases.filter((entry) => entry.binding.releaseId !== binding.releaseId), { binding, sha256, byteLength: bytes.length }];
await writeFile(catalogPath, `${JSON.stringify({ releases })}\n`);
console.log(JSON.stringify({ releaseId: binding.releaseId, sha256, claims: payload.claims.length }));
