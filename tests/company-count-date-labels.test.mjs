import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const product = readFileSync("components/product-reset.tsx", "utf8");
const preview = readFileSync("components/tranche4-candidate-preview.tsx", "utf8");

test("company counts come from release membership, not a fixed number", () => {
  assert.doesNotMatch(product, /\/17 comparable|17 public companies/);
  assert.doesNotMatch(preview, /17 public companies|"17 companies"/);
  assert.match(product, /analytics\.companies\.length\} public companies/);
  assert.match(preview, /model\.manifest\.counts\.entityCount\} public companies/);
});

test("eligible periods and effective time are not labelled as filings or publication", () => {
  assert.doesNotMatch(product, /Release date|Newer filing received|Newer report received|Latest company report/);
  assert.match(product, /Release effective/);
  assert.match(product, /Latest eligible period/);
});
