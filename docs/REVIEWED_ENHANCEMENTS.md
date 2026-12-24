# Reviewed evidence-layer release

The owner approved review fixes, both repository merges and production rollout on 25 December 2026. The private implementation is PR #106. This public companion preserves the active dataset `dataset-release:12:66c3a68f435dd670296e`, its 1,944 observations / 22 companies, all original release roots and the Release 11 rollback bytes.

## Current behavior

- The Overview separates its latest-cycle window (at least 80% of tracked companies represented) from the shared all-company comparison window. Latest-cycle totals use matching valid companies in both years. Constant-panel charts use the same compatible companies at every plotted point.
- Trends offers rolling totals, completed fiscal years, individual-company standalone quarters and YTD views. Company charts preserve fiscal years and empty unreported quarter slots. YTD is never presented as a standalone quarter.
- Insights method `release-insights-method@1.1.0` checks cross-year measurement scope, currency, unit and source concepts. The reviewed Alphabet consolidated-revenue transition is the only concept equivalence. Its 2024 revenue is identically repeated in the [2025 income statement](https://www.sec.gov/Archives/edgar/data/1652044/000165204426000018/R5.htm) and [2024 income statement](https://www.sec.gov/Archives/edgar/data/1652044/000165204425000014/R5.htm). The derived package has 20 comparable revenue companies, 19 CapEx and 19 R&D companies; missing values never become zero.
- Latest-cycle and shared-window company calculations expose their real contributing observations, signs, periods, source filings and filing dates. Derived fourth-quarter references expand to annual-minus-YTD source inputs.
- Explorer filters are URL-addressable. Filtered CSV/JSON requests carry the displayed release ID and return an explicit conflict after a release change, rather than silently exporting another release. The unchanged versioned full exports remain available.
- Historical manifests, source/coverage/revision data, corrections, exports and metadata-only release pages use their requested published release. Authentication errors fail closed. The current-release index remains current-only for refresh compatibility; the separate history index lists at most 24 published releases.
- Active compatible successors read insights advertised by their authenticated analytics manifest. Index/payload hashes, complete release bindings, schema/method, counts and 512,000-byte payload limits are checked. Exact approved bundled sidecars support already-published Release 12 without editing immutable analytics. Unsupported production presentations show a bounded unavailable view instead of loading the entire records file.

The method-1.1 Release 12 insights index is `4197e9c0f19962dd1b0165c7d3a0237bf89c57c706ccce2f180c347717298abb`. It includes six correction events alongside the observation delta; a correction/withdrawal can also appear in the removed-observation category. Original dataset and quality roots are unchanged.

## Review and operational boundaries

The imported spending catalog remains empty. Import and runtime gates require human approval of both the 43 amount claims and five AI-only absence assessments. Development-only drafts cannot load through production transport. `/spending` remains an unpublished placeholder and research briefs stay private drafts.

Required checks include full repository verification, Cloudflare build/sanitization/secret scan, standard fallback smoke, exact-release current/history exports, a local same-build rollback/restore rehearsal, and browser checks of annual/interim views, sources, URL filters, mobile navigation and keyboard access. Automated accessibility checks cover the main routes at desktop and 390px; they are evidence for tested flows, not certification of every assistive technology.

Preserve provider variables/secrets/bindings, source controls, source policies, schema and RLS. Deploy the compatible private reader first, then this public application after required CI and the documented solo-maintainer review exception where applicable. Record actual Worker versions, live smoke results and rollback pointers after rollout. No dataset promotion, secret rotation, new scheduler or paid service is included.
