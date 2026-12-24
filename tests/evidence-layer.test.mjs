import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import test from "node:test";

const load = (path) => import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(readFileSync(path, "utf8").replace('import "server-only";', "").replace(/import \{ getCloudflareContext \}[^;]+;/, ""))).toString("base64")}`);
const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const { resolveCompanyKey, companyHref } = await load("src/ui/company-slugs.ts");
const { toCsv } = await load("src/server/release-insights/csv.ts");
const { queryExplorer, parseExplorerFilters, matchExplorerRows, explorerHref } = await load("src/server/release-insights/explorer.ts");
const { changeSummary, xml } = await load("src/server/release-insights/summary.ts");
const { createProductionReleaseTransport } = await load("src/server/data-releases/production-transport.ts");
const catalog = JSON.parse(readFileSync("src/server/release-insights/generated/insights-binding.json", "utf8"));
const entry = catalog.releases.at(-1);
const artifact = (name) => JSON.parse(readFileSync(`public/release-insights/${entry.assetRoot}/${name}`, "utf8"));
const explorer = artifact("insights-explorer.json").payload;

test("insight files match their recorded checksums and release", () => {
  for (const release of catalog.releases) for (const item of release.artifacts) {
    const bytes = readFileSync(`public/release-insights/${release.assetRoot}/${item.name}`);
    assert.equal(bytes.length, item.byteLength);
    assert.equal(sha256(bytes), item.sha256);
    assert.equal(JSON.parse(bytes).binding.releaseManifestHash, release.binding.releaseManifestHash);
  }
});

test("company addresses resolve safely", () => {
  assert.equal(resolveCompanyKey("alphabet"), "entity:company:google");
  assert.equal(resolveCompanyKey("entity%3Acompany%3Ameta"), "entity:company:meta");
  assert.equal(companyHref("entity:company:meta"), "/companies/meta");
  for (const bad of ["%E0%A4%A", "../secret", "", "a b"]) assert.equal(resolveCompanyKey(bad), null);
});

test("explorer filters combine, page and report unknown values", () => {
  const all = queryExplorer(explorer, {});
  assert.equal(all.matched, entry.binding.observationCount);
  assert.equal(all.rows.length, 50);
  const nvidia = queryExplorer(explorer, { q: "nvidia revenue", period: "quarter", page: "999" });
  assert.ok(nvidia.matched > 0 && nvidia.page === nvidia.pageCount);
  assert.ok(nvidia.rows.every((row) => row.displayName === "NVIDIA" && row.metricKey === "revenue" && row.periodClass === "quarter"));
  assert.deepEqual(queryExplorer(explorer, { company: "nope", page: "-1" }).ignored, ["company"]);
  const { filters } = parseExplorerFilters({ q: "a&b", metric: "revenue" }, explorer);
  assert.equal(explorerHref("/observations", filters, { page: "2" }), "/observations?q=a%26b&metric=revenue&page=2");
  assert.equal(matchExplorerRows(explorer, parseExplorerFilters({ metric: "revenue" }, explorer).filters).every((row) => row.metricKey === "revenue"), true);
});

test("twelve-month totals equal the sum of companies with both years", () => {
  const { latestCycle } = artifact("insights-cycle.json").payload;
  for (const metric of Object.values(latestCycle.metrics)) {
    // A company counts only when both years are available, so growth compares the same companies.
    const used = metric.companies.filter((company) => company.value && company.priorValue);
    assert.equal(used.length, metric.matchedCompanyCount);
    assert.equal(used.reduce((sum, company) => sum + BigInt(company.value), 0n).toString(), metric.total);
    assert.equal(metric.missing.length + used.length, latestCycle.trackedCompanyCount);
  }
});

test("spreadsheet and feed output is escaped", () => {
  assert.equal(toCsv(["a"], [["=1+1"], ["-5.2"], ['x"y'], [null]]), '"a"\n"\'=1+1"\n"-5.2"\n"x""y"\n""\n');
  assert.equal(xml('<a&"b">'), "&lt;a&amp;&quot;b&quot;&gt;");
  assert.match(changeSummary(artifact("insights-change.json").payload), /^42 figures added, 6 removed and 0 amounts changed\./);
});

test("unreviewed spending disclosures are never bundled", () => {
  const disclosures = JSON.parse(readFileSync("src/server/release-insights/generated/capex-disclosure-binding.json", "utf8"));
  for (const item of disclosures.releases) {
    const { payload } = JSON.parse(readFileSync(`public/capex-disclosures/${item.sha256}.json`, "utf8"));
    assert.equal(payload.reviewState, "human_reviewed");
    assert.ok(payload.claims.every((claim) => claim.reviewState === "approved"));
  }
  const reader = readFileSync("src/server/release-insights/reader.ts", "utf8");
  assert.match(reader, /NODE_ENV !== "development" \|\| active\.transport \|\| !previewPath/);
});

const currentId = `dataset-release:12:${"a".repeat(20)}`, earlierId = `dataset-release:11:${"b".repeat(20)}`;
function historyTransport({ status = 200, tamper = false } = {}) {
  const csv = "a,b\n1,2\n";
  const manifest = JSON.stringify({ releaseId: earlierId, releaseContractVersion: "public-dataset-release@34.0.0", recordSchemaVersion: "public-record@34.0.0", publicationEnabled: false, artifacts: [{ name: "manifest.json", mediaType: "application/json", sha256: null, byteLength: null }, { name: "records.csv", mediaType: "text/csv", sha256: sha256(csv), byteLength: csv.length }] });
  const hashOf = (value) => value.repeat(64);
  const index = { releaseId: currentId, status: "published", publicationEnabled: true, manifestHash: hashOf("1"), qualityReportHash: hashOf("2"), analyticsManifestHash: hashOf("3"), latestSourceAttributedCount: 1, verifiedCount: 0, sampleRecordCount: 0, criticalBreachCount: 0, publishedAt: "2026-12-24T00:00:00.000Z" };
  const history = { currentReleaseId: currentId, releases: [currentId, earlierId].map((releaseId) => ({ releaseId, status: "published", manifestHash: releaseId === earlierId ? sha256(manifest) : hashOf("1"), latestSourceAttributedCount: 1, verifiedCount: 0, publishedAt: "2026-12-24T00:00:00.000Z" })) };
  return createProductionReleaseTransport({ fetch: async (request) => {
    const path = new URL(request.url).pathname;
    if (path === "/internal/release-history/index.json") return status === 200 ? Response.json(history) : new Response("", { status });
    if (path.startsWith("/internal/release-history/")) return new Response(path.endsWith("manifest.json") ? manifest : tamper ? "changed" : csv, { headers: { "x-release-id": earlierId } });
    return Response.json(index);
  } }, "t".repeat(64));
}

test("earlier releases are checked against their own trust root", async () => {
  const transport = historyTransport();
  assert.equal((await transport.history()).length, 2);
  assert.equal((await transport.historicalArtifact(earlierId, "records.csv")).bytes.toString(), "a,b\n1,2\n");
  assert.equal((await transport.historicalArtifact(earlierId, "manifest.json")).releaseId, earlierId);
  await assert.rejects(() => transport.historicalArtifact(`dataset-release:3:${"c".repeat(20)}`, "records.csv"), /Unknown production release/);
  await assert.rejects(() => transport.historicalArtifact(earlierId, "../secret.json"), /unsafe artifact name/);
  await assert.rejects(() => historyTransport({ tamper: true }).historicalArtifact(earlierId, "records.csv"), /hash mismatch/);
  assert.equal(await historyTransport({ status: 404 }).history(), null);
  await assert.rejects(() => historyTransport({ status: 401 }).history(), /returned 401/);
});

test("bars start at zero and missing values are not drawn as amounts", () => {
  const ui = readFileSync("components/product-reset.tsx", "utf8") + readFileSync("components/insights.tsx", "utf8");
  assert.doesNotMatch(ui, /Math\.max\([^\n]*\* 100, [23]\)/);
  assert.match(ui, /No comparable figure/);
  assert.match(ui, /No quantified AI share in this release/);
});

test("pages ask for insights from the release they already read", () => {
  for (const page of ["app/page.tsx", "app/market/page.tsx", "app/companies/page.tsx", "app/companies/[entityKey]/page.tsx"]) {
    const source = readFileSync(page, "utf8");
    assert.match(source, /getActiveInsights\(product\.release\?\.releaseId\)/);
    assert.doesNotMatch(source, /getActiveInsights\(\)|getCapexDisclosures\(\)/);
  }
});
