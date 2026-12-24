# Public Data Releases

## Reviewed release insights

See [Reviewed evidence-layer release](REVIEWED_ENHANCEMENTS.md) for method 1.1, the separately labelled latest-cycle/shared windows, validated historical reads, release-bound filtered exports and the strict human-review publication gate. Original published artifacts retain their exact historical wording and bytes.


## Release-driven presentation — 2026-12-24

Public PR #77 consumes the presentation package produced by private PR #104. The active validated release manifest and analytics manifest bind the presentation index, which names bounded summary, company, search and observation-page payloads by SHA-256 and byte length. Each envelope repeats the release, manifest, input-set and schema binding. Compatible successor releases use the same reader. Corrupt or mismatched advertised packages fail closed. Releases without an advertised compatible package use an exact bundled package when available, or the existing explicit fallback.

`node scripts/data/import-release-presentation.mjs <release-bundle-directory>` verifies the package and imports its content-addressed assets. The public build needs only the reviewed public artifacts committed in this repository. Release 11 and Release 12 have packages for 22 companies. Original Candidate 8 presentation assets and historical release identifiers retain their bytes.

Explorer routes render at most 50 rows. Comparison selections use the `companies` URL parameter. Filing dates, fiscal-period ends and release dates have separate labels. The Data page links to existing versioned CSV/JSON downloads and shows one working API example. The shared comparison endpoint follows eligible observations in the release, including explicit mapping limitations.


The `/data` surface distributes reviewed outputs from the private data engine.
The public application does not query private services or recompute visibility,
trust, verified-lane, headline, or publication policy.

## Candidate identity

- Release: `dataset-release:1:5424bda5073c2a1a09cb`
- Contract: `public-dataset-release@34.0.0`
- Manifest SHA-256: `30b8a9ccb5687695ef4603b57e57879c3e8718f17b5f5b2cc51d397a59e0c7f3`
- Status: local/CI candidate; production publication is disabled

The server-only adapter validates the manifest trust root, exact required file
set, artifact hashes and byte lengths, public-material scan, schema versions,
release ID, record membership, and publication gate before serving the bundle.

## HTTP contract

- `GET /api/data/releases` lists releases with a short revalidation cache.
- `GET /api/data/releases/{releaseId}` returns the immutable manifest.
- `GET /api/data/releases/{releaseId}/records` accepts `lane` and `format`.
- `GET /api/data/releases/{releaseId}/coverage` accepts `json` or `csv`.
- `GET /api/data/releases/{releaseId}/sources` accepts `json` or `csv`.
- `GET /api/data/releases/{releaseId}/revisions` returns immutable history.
- `GET /api/data/releases/{releaseId}/artifacts/{name}` returns a named artifact.
- `GET /api/data/corrections` returns the mutable cursor-ordered correction feed.

Versioned artifacts use `public, max-age=31536000, immutable`. Mutable indexes
and correction feeds use `public, max-age=60, must-revalidate`. Every successful
response includes a SHA-256-derived ETag and honors `If-None-Match` with `304`.

## Interpretation

The latest source-attributed lane includes visible records that may still need
human review. The verified lane contains only explicit private-engine members.
Coverage states describe the expected matrix and are not trust labels. Missing,
not-disclosed, pending-review, and unknown cells must never become zero-valued
observations. The first candidate reports 4 covered cells out of a deliberately
limited 60-cell denominator, or 6.67%.
