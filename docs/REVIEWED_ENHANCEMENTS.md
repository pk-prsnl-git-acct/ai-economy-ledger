# Reviewed evidence-layer release

## 2026-12-25 visual narrative completion (PR #78)

The homepage leads with an indexed visual comparison on one identical 19-company panel with matching fiscal endpoints: capital spending $776.9B, up 86.3%; revenue $2.532T, up 25.4%. A proportional stacked chart shows the top five companies account for 96.3% of that panel’s spending. Company links expose calculation inputs and official filings; expandable comparison details name every included/excluded company and both endpoints. The shared stack window is separately labelled 2026-Q1 across 22 companies, while the lead panel uses 2026-Q3. Raw release identifiers and citations remain expandable; internal bindings and export provenance remain exact.

Method 1.2 adds the paired panel, retains the narrow reviewed Alphabet transition, and preserves exact concept identity beyond that transition window. Prior immutable release/sidecar folders remain intact.

The owner approved review fixes, both repository merges and production rollout on 25 December 2026. The private implementation is PR #106. This public companion preserves the active dataset `dataset-release:12:66c3a68f435dd670296e`, its 1,944 observations / 22 companies, all original release roots and the Release 11 rollback bytes.

## Current behavior

- The Overview separates its latest-cycle window (at least 80% of tracked companies represented) from the shared all-company comparison window. Latest-cycle totals use matching valid companies in both years. Constant-panel charts use the same compatible companies at every plotted point.
- Trends offers rolling totals, completed fiscal years, individual-company standalone quarters and YTD views. Company charts preserve fiscal years and empty unreported quarter slots. YTD is never presented as a standalone quarter.
- Insights method `release-insights-method@1.2.0` checks cross-year measurement scope, currency, unit and source concepts. The reviewed Alphabet consolidated-revenue transition is the only concept equivalence. Its 2024 revenue is identically repeated in the [2025 income statement](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000018/R5.htm) and [2024 income statement](https://www.sec.gov/Archives/edgar/data/1652044/000165204425000014/R5.htm). The derived package has 20 comparable revenue companies, 19 CapEx and 19 R&D companies; missing values never become zero.
- Latest-cycle and shared-window company calculations expose their real contributing observations, signs, periods, source filings and filing dates. Derived fourth-quarter references expand to annual-minus-YTD source inputs.
- Explorer filters are URL-addressable. Filtered CSV/JSON requests carry the displayed release ID and return an explicit conflict after a release change, rather than silently exporting another release. The unchanged versioned full exports remain available.
- Historical manifests, source/coverage/revision data, corrections, exports and metadata-only release pages use their requested published release. Authentication errors fail closed. The current-release index remains current-only for refresh compatibility; the separate history index lists at most 24 published releases.
- Active compatible successors read insights advertised by their authenticated analytics manifest. Index/payload hashes, complete release bindings, schema/method, counts and 512,000-byte payload limits are checked. Exact approved bundled sidecars support already-published Release 12 without editing immutable analytics. Unsupported production presentations show a bounded unavailable view instead of loading the entire records file.

The method-1.2 Release 12 insights index is `a1b1484136068a26f2f5d0ad3df244ed85c92e4534f3cf8b9e665fbc81f11377`. It includes six correction events alongside the observation delta; a correction/withdrawal can also appear in the removed-observation category. Original dataset and quality roots are unchanged.

## Review and operational boundaries

The imported spending catalog remains empty. Import and runtime gates require human approval of both the 43 amount claims and five AI-only absence assessments. Development-only drafts cannot load through production transport. `/spending` remains an unpublished placeholder and research briefs stay private drafts.

Required checks include full repository verification, Cloudflare build/sanitization/secret scan, standard fallback smoke, exact-release current/history exports, a local same-build rollback/restore rehearsal, and browser checks of annual/interim views, sources, URL filters, mobile navigation and keyboard access. Automated accessibility checks cover the main routes at desktop and 390px; they are evidence for tested flows, not certification of every assistive technology.

Preserve provider variables/secrets/bindings, source controls, source policies, schema and RLS. Deploy the compatible private reader first, then this public application after required CI and the documented solo-maintainer review exception where applicable. Record actual Worker versions, live smoke results and rollback pointers after rollout. No dataset promotion, secret rotation, new scheduler or paid service is included.

## Security-patched runtime

The final rollout uses Next.js 16.5.2, OpenNext Cloudflare 1.21.2, Wrangler 4.177.0, matching Next lint configuration and PostCSS 8.5.23. This supersedes the historical foundation pins. The framework upgrade addresses the vendor’s [critical App Router cache advisory](https://github.com/vercel/next.js/security/advisories/GHSA-673q-mjm6-r5xr) and [image-optimization advisory](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw). Bounded transitive overrides patch the remaining audited build/runtime dependencies; CI now runs a high/critical dependency audit. The full locked dependency audit reports zero vulnerabilities at verification time. Full repository checks, build, sanitizer/secret scan and runtime smoke must pass on these exact pins.

## Live verification and focused mobile closeout

PR #78 merged as `8ad29bbc35282b111e7a86c1a174aa0c9deaab58` and deployed public Worker `f237ca6d-e65f-4f58-972f-93b5a5589fc9`. Exact live R12/R11 manifests and selected artifacts matched their immutable hashes; 24 page/artifact checks passed, with the largest checked HTML 448,759 bytes. The current insight index matched `a1b1484136068a26f2f5d0ad3df244ed85c92e4534f3cf8b9e665fbc81f11377`. Desktop/mobile screenshots confirm the visual narrative and no raw technical ID in the main visible text. Mobile menu and comparison/provenance details work with the keyboard.

The wider 23-route mobile audit found two data-page defects corrected in PR #79: wrapping the API example and keyboard focus on the coverage matrix. Its three insight CSV links now carry release identity. Recheck these fixes in the built preview and live after the normal CI/merge/deployment gates. Preserve the security-patched prior Worker for rollback.

The legacy/unavailable-presentation data-download fallback now reads lane counts from its pinned manifest instead of parsing the complete records files merely to count them. This preserves exact download links while bounding fallback work.

The public methodology now explains paired panels, constant-panel trends, TTM formulas and primary-role company-wide grouping. Its earlier blanket claim that no comparisons or layer totals are calculated is superseded; AI-only market sizing and inferred allocations remain unsupported.
