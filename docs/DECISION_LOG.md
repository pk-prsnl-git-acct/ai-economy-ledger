# Decision Log

## 2026-12-25 production rollout and mobile closeout (PR #79)

Public implementation PR #78 merged as `8ad29bbc35282b111e7a86c1a174aa0c9deaab58`; final-head and merged-main CI, 133 tests, Cloudflare build/scans and 26-page/10-API smoke passed. Its deployed Worker is `f237ca6d-e65f-4f58-972f-93b5a5589fc9`. Live exact-release checks passed for 24 page/artifact checks, current/historical export hashes, the method-1.2 insight root, redirects and release-conflict guards. The dataset remains Release 12: 1,944 observations / 22 companies / zero human-verified records.

The wider live mobile audit identified two remaining data-page issues. PR #79 wraps the long API example and makes the coverage table keyboard-scrollable. It also pins the three ready-made insight CSV links to the displayed release. The initial rollout and this focused follow-up use the same required CI, merged-main build/preview and live-check gates; Cloudflare and GitHub remain authoritative for deployment/merge identity. The prior security-patched Worker above is retained for rollback.

Next scope: await owner feedback and attributable human review of 43 curated amounts plus five absence assessments. No additional dataset promotion, infrastructure, schedule, source-policy or schema change is authorized by this closeout.

## 2026-12-25 visual narrative completion (PR #78)

The homepage leads with an indexed visual comparison on one identical 19-company panel with matching fiscal endpoints: capital spending $776.9B, up 86.3%; revenue $2.532T, up 25.4%. A proportional stacked chart shows the top five companies account for 96.3% of that panel’s spending. Company links expose calculation inputs and official filings; expandable comparison details name every included/excluded company and both endpoints. The shared stack window is separately labelled 2026-Q1 across 22 companies, while the lead panel uses 2026-Q3. Raw release identifiers and citations remain expandable; internal bindings and export provenance remain exact.

Method 1.2 adds the paired panel, retains the narrow reviewed Alphabet transition, and preserves exact concept identity beyond that transition window. Prior immutable release/sidecar folders remain intact.

## 2026-12-25 reviewed enhancement rollout

- Owner approved fixing, merging and deploying the reviewed enhancement scope. Private PR #106 is the compatible producer/history companion; this public branch contains the separate consumer/UI changes.
- Review fixes add live successor insights, complete historical readers, release guards on filtered downloads, real signed source inputs, typed fiscal years, working interim Trends views and bounded production fallback/release-detail pages.
- Method `release-insights-method@1.2.0` and the regenerated Release 12 insights index `a1b1484136068a26f2f5d0ad3df244ed85c92e4534f3cf8b9e665fbc81f11377` preserve the immutable dataset. The narrow Alphabet tag equivalence is supported by official comparative statements.
- The public spending catalog remains empty until all 43 claims and five absence assessments receive attributable human review. No draft was published.
- Details and rollout gates: `docs/REVIEWED_ENHANCEMENTS.md`. Public GitHub PR #78 contains this scope. Security review upgraded the affected framework/adapter/toolchain and compatible transitive dependencies; the full locked audit is clean. Final live outcomes are recorded after rollout.


Material decisions use stable identifiers and remain append-only. Reversals reference the superseded decision.

## 2026-12-24 two comparison windows

- The latest-cycle window is the newest quarter reached by at least 80% of tracked companies. It answers what changed recently and names every company left out.
- The shared window is the newest quarter reached by every company. Rankings and stack totals keep using it.
- The two are always labelled and never combined.
- The release list API keeps returning only the current release, because the private refresh depends on that. History has its own address.

## 2026-07-14 — Public app renders PR33 decisions without recomputing policy

- Decision: consume the merged private PR33 `public-trust-admin-review@33.0.0`
  contract through the existing server-only fixture adapter and render its
  explicit visibility, verified-lane, headline, publication, autonomy, and
  certification fields.
- Why: `system_validated` may enter the verified lane only when the private
  engine explicitly permits it; neither trust state nor browser logic is enough
  to infer that privilege.
- Consequence: selectors fail closed on incompatible or internally inconsistent
  decisions, human and system verification remain visually distinct, inactive
  certification cannot retain stronger lanes, and the browser does not recreate
  private certification policy. Publication remains disabled and no production
  infrastructure changes are included.

## 2026-07-13 — Public app consumes PR30.1A through a fixture-backed trust adapter

- Decision: implement PR30.1B with protected admin Server Components and a
  server-only PR30.1A contract adapter, backed by rights-safe fixtures in CI.
- Why: the public app needs trust-state UI and review workflows before the first
  production dataset, but CI must not require private-engine endpoints,
  production secrets, raw evidence, or publication enablement.
- Consequence: `/admin/review`, `/admin/review/[reviewCaseId]`, and
  `/admin/settings/data-trust` reuse the existing Supabase session and
  `private.app_user_roles` authorization path; public values render explicit
  trust labels and unverified disclosures; Logical PR 31 remains unstarted.

## DEC-001 — Cloudflare-first runtime

- Date: 2026-07-09
- Status: accepted
- Decision: Deploy the Next.js application through OpenNext on Cloudflare Workers. Use Cloudflare-native scheduling and asynchronous services.
- Rationale: coherent low-cost edge platform, scheduled work, caching, and reduced dependence on GitHub or a framework-specific host.

## DEC-002 — Supabase for Postgres and authentication

- Date: 2026-07-09
- Status: accepted
- Decision: Use Supabase Postgres, Auth, and RLS as the canonical data and identity layer.
- Rationale: portable SQL foundation with managed authentication and explicit access policies.

## DEC-003 — Modular monolith

- Date: 2026-07-09
- Status: accepted
- Decision: Keep v0.1 in one repository and deployment with typed domain-module boundaries.
- Rationale: preserves maintainability without premature distributed-system complexity.

## DEC-004 — Public repository with owner-controlled writes

- Date: 2026-07-10
- Status: accepted
- Decision: Keep the repository public while only the owner has direct write access.
- Rationale: transparency and early credibility support the product thesis. Protected branches and PR workflow control changes.

## DEC-005 — Repository-specific Git identity

- Date: 2026-07-10
- Status: accepted
- Decision: Authenticate only as `pk-prsnl-git-acct` and use `PK RSV Personal <pankaj.kharode@gmail.com>` locally for this repository.
- Rationale: prevents cross-account commits and preserves accurate authorship.

## DEC-006 — Explicit OpenNext Cloudflare configuration

- Date: 2026-07-10
- Status: accepted
- Decision: Maintain reviewed `wrangler.toml` and `open-next.config.ts` files rather than running remote-aware automatic migration.
- Rationale: keeps Worker name, compatibility flags, assets, and observability visible in Git while avoiding accidental R2 creation, deployment, or DNS mutation.

## DEC-007 — Pinned runtime toolchain and lifecycle allowlist

- Date: 2026-07-10
- Status: accepted
- Decision: Pin direct runtime/build dependencies exactly and allow dependency lifecycle scripts only for the reviewed Next.js/OpenNext build packages.
- Rationale: reproducible builds and explicit supply-chain review outweigh convenience from floating versions or blanket script approval.

## DEC-008 — Isolated database schemas and narrow public API

- Date: 2026-07-10
- Status: accepted
- Decision: Keep canonical data in unexposed `ledger`, authorization state in unexposed `private`, and expose only reviewed publication RPCs from `api`.
- Rationale: schema isolation reduces accidental Data API exposure while RLS, explicit grants, and published/non-sample predicates provide defense in depth.

## DEC-009 — Drizzle types with Supabase SQL migrations

- Date: 2026-07-10
- Status: accepted
- Decision: Use Drizzle for typed PostgreSQL schema/query contracts and generate into the repository-owned Supabase migration history. Keep RLS, grants, triggers, and RPC functions in reviewed SQL within the same migration.
- Rationale: the application gets portable compile-time types without limiting PostgreSQL security features or allowing direct schema pushes.

## DEC-010 — Append-only reviewed observations and snapshots

- Date: 2026-07-10
- Status: accepted
- Decision: Approved or superseded claims and observations are immutable to reviewers. Corrections create linked observations and append-only revision records; public output is delivered as versioned content-hashed snapshots.
- Rationale: financial claims require reproducible lineage and visible correction history rather than silent overwrites.

## DEC-011 — Explicit operational checkpoint PRs

- Date: 2026-07-11
- Status: accepted
- Decision: Add named checkpoint PRs between large implementation phases: Cloudflare/OpenNext preview smoke, hosted Supabase migration apply, route skeleton, demo import/sample isolation, published snapshot/public API, admin bootstrap/RLS smoke, and production deploy/domain smoke.
- Rationale: the product needs proof at operational boundaries, not only code review. Checkpoint PRs prevent skipped migrations, unsafe public access, static mock data being mistaken for live data, sample data leaking into verified totals, and production deploys without final smoke evidence.

## DEC-012 — Combine PR 4 and route skeleton coverage by default

- Date: 2026-07-11
- Status: accepted
- Decision: Treat the Ledger Dark UX shell and the full required route skeleton/navigation coverage as one default logical PR 4 scope. Keep a separate logical PR 4.5 only when route coverage must be deferred for scope-control reasons discovered during implementation.
- Rationale: the route skeleton is part of making the shell usable and reviewable. Splitting it by default adds process overhead without much additional risk reduction, while still allowing a follow-up checkpoint if PR 4 becomes too large.

## DEC-013 — Combine PR 5, PR 7, and PR 8 with their related half-step checkpoints by default

- Date: 2026-07-11
- Status: accepted
- Decision: Treat PR 5 with demo import/sample isolation, PR 7 with published snapshots/public API, and PR 8 with admin bootstrap/RLS smoke as combined default scopes. Keep separate logical PR 5.5, 7.5, or 8.5 only when those proof steps must be deferred for scope-control reasons discovered during implementation.
- Rationale: these verification steps are tightly coupled to the main feature scopes and are usually part of making the feature reviewable. Keeping them together by default reduces coordination overhead while preserving the option to split if a scope grows too large.

## DEC-014 — Keep KPI calculations pure before publication wiring

- Date: 2026-07-11
- Status: accepted
- Decision: Implement PR 6 KPI formulas as pure local calculation functions with fixed-scale decimal arithmetic, approved/non-sample filtering, and diagnostics before connecting them to database reads, public APIs, or published snapshots.
- Rationale: financial formula behavior needs deterministic tests and review before runtime wiring. Keeping the module side-effect-free prevents sample data, pending records, or low-confidence exclusions from becoming public output by accident.

## DEC-015 — Separate deterministic generation from public delivery and approval

- Date: 2026-07-11
- Status: accepted
- Decision: Generate versioned content-hashed snapshots through a pure builder and persist them as drafts only. Deliver public data through the existing publishable-key RPC boundary, and reserve the authenticated review/publish transition for PR 8.
- Rationale: this keeps calculation reproducibility, editorial approval, and anonymous delivery as independently testable trust boundaries. A generator cannot make its own output public, and public routes cannot query canonical records.

## DEC-016 — Server-side admin authorization boundary

- Date: 2026-07-11
- Status: accepted
- Decision: Protect admin routes through server-side Supabase session verification and `private.app_user_roles` lookup rather than adding browser-side auth helpers or trusting user metadata.
- Rationale: reviewer/admin authorization must remain immediately revocable, database-backed, and unavailable to client-side manipulation. Avoiding a browser auth dependency also keeps service-role and database credentials out of public bundles while preserving the existing Supabase Auth and RLS model.

## DEC-017 — Evidence-linked circularity and non-publishing scenarios

- Date: 2026-07-11
- Status: accepted
- Decision: Treat directed cycles as analytical signals while allowing adjusted totals to change only through approved, non-sample relationships linked to exact observations. Evaluate scenarios as deterministic baseline-preserving transformations that cannot publish or mutate canonical facts.
- Rationale: graph topology alone does not prove double counting. Observation links make deductions auditable, one-time adjustment prevents duplicate edges from double-subtracting, and a non-publishing scenario boundary keeps assumptions visibly separate from reviewed evidence.

## DEC-018 — Read-only readiness before production deploy

- Date: 2026-07-11
- Status: accepted
- Decision: Implement production readiness as a protected read-only health route plus a Cloudflare Cron Worker wrapper that delegates normal HTTP traffic to OpenNext and scheduled events to the health route.
- Rationale: OpenNext owns the generated HTTP Worker, while Cloudflare Cron requires a scheduled event handler. A thin wrapper keeps the adapter path intact, adds scheduled checks without production mutation, and makes readiness observable before the first domain deployment.

## DEC-019 — Hash-bound public dataset distribution

- Date: 2026-07-14
- Status: accepted
- Decision: Treat the private data engine's manifest hash as the public release trust root. Serve only the fixed, reviewed artifact set after server-side contract, hash, byte-length, membership, and private-material validation; cache versioned bytes immutably while revalidating mutable indexes and correction feeds.
- Rationale: public distribution must be independently buildable and transparent without importing private policy or infrastructure. Binding every download to one reviewed manifest prevents silent artifact drift, while separate cache classes preserve immutable history and timely correction discovery.
## 2026-07-14 — PR36 public UI consumes quality decisions without recomputation

- Decision: copy the exact private quality contract/report and validate them in a server-only adapter before rendering safe public and protected admin summaries.
- Rationale: quality status, drift, suspension, and trust decisions belong to the private engine; browser recomputation could diverge or expose restricted operational context.
- Consequence: missing and low-sample evidence stays visible, while live transport, external alerts, production enforcement, deployment, secrets, and publication remain disabled.

## 2026-07-14 — PR37 public analytics render private decisions verbatim

- Decision: validate the exact private PR37 contract and artifacts in a server-only adapter, then render availability, truth, trust, coverage, quality, and lineage without browser recomputation.
- Rationale: a five-company, six-record release supports useful limited profiles and ledger views but not defensible market totals, price indices, facility pipelines, relationship graphs, or trends.
- Consequence: limited and unavailable states are first-class UI, missing data is never zero, immutable APIs expose only safe artifacts, and no deployment, publication, private endpoint, secret, or infrastructure mutation occurs.

## 2026-12-24 — Resolve rich presentation through the active immutable release

Use the private analytics manifest as the trust root for presentation indexes on compatible future releases. Validate the release ID, release manifest, input hash, contract, payload digest and byte length before rendering. Keep bounded build-time packages for already-published Release 11 and the exact staged successor, indexed by their own immutable presentation digest. The public repository remains independently buildable. Production never uses the preview flag to select a release. Supported successor releases and rollback work through the same reader, while unsupported releases retain explicit fallback behavior and versioned downloads.

The legacy/unavailable-presentation data-download fallback now reads lane counts from its pinned manifest instead of parsing the complete records files merely to count them. This preserves exact download links while bounding fallback work.

The public methodology now explains paired panels, constant-panel trends, TTM formulas and primary-role company-wide grouping. Its earlier blanket claim that no comparisons or layer totals are calculated is superseded; AI-only market sizing and inferred allocations remain unsupported.
