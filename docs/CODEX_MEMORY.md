# Codex Memory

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


## 2026-12-24 evidence-layer enhancements (local branch, not published)

- Branch `feat/evidence-layer-enhancements`. No pull request, push or deployment has been made.
- The Overview leads with the latest reporting cycle, one main trend, the release's changes and AI Stack coverage with named gaps. The older shared window stays separate and labelled.
- Trends uses three separate charts. Company pages add matching-period growth, interim charts, calculation inputs with filing links, short addresses and proper not-found responses.
- The Data Explorer adds company, metric, period and year filters, and downloads that match the filters.
- New: `/changes` with a feed, `/api/data/observations`, `/api/data/insights`, `/api/data/release-history`, sitemap, robots, `llms.txt` and citations.
- `/spending` stays empty until a fully human-reviewed disclosure package is imported. The importer refuses drafts.
- Insights are bound to one release and its manifest hash. A release without matching insights falls back to the earlier views; it never shows another release's analysis.

## 2026-12-24 release-driven public data refresh

- GitHub PR #77 on `fix/release-driven-data-refresh` consumes the private release-presentation contract through the existing release service and Worker assets.
- The reader verifies active release ID, immutable manifest and input hashes, analytics/index/payload digests, schema, pagination and size bounds. Cache keys include the release manifest and payload digest.
- Exact presentation packages for Release 11 (1,908 observations) and Release 12 (1,944 observations) cover all 22 published companies. Later compatible releases obtain their package from the live analytics manifest without editing source-code hashes.
- Overview, Trends, company profiles and Data Explorer use bounded presentation artifacts. `/events` shares the paginated Explorer route. Existing pinned APIs and downloads retain their contracts.
- Comparison selections use the `companies` URL parameter. Annual chart years derive from the release data. Source tables show filing dates beside fiscal-period ends, and product status includes release dates.
- Digital Realty's current approved revenue mapping ends at 2026-03-31. The existing common comparison methodology therefore remains at 2026-Q1, while newer company reports remain visible.
- Verification covers full repository checks, same-build successor/rollback and integrity failure tests, Cloudflare build/preview, and exact-release desktop/mobile smoke. The production-mode local fixture also verifies the staged release CSV/JSON byte hashes and empty verified lane. Production deployment follows verified PR merge.


This document contains durable implementation context for future coding sessions. It must never contain secrets.

## Always remember

- Read `PROJECT_TRACKER.md`, `PR_LOG.md`, `DECISION_LOG.md`, and relevant domain docs first.
- Work one reviewed PR scope at a time.
- Product name: AI Economy Ledger.
- Canonical domain: `https://aieconomyledger.com`.
- Runtime: Cloudflare Workers through OpenNext.
- Database/Auth: Supabase.
- Package manager: pnpm.
- Production jobs must be Cloudflare-native, not GitHub Actions.
- All financial metrics require lineage, periods, confidence, review state, and methodology version.
- Sample workbook values are illustrative and never verified facts.
- Keep private component environment files and `.env.local` out of Git.
- Use only the repository-specific GitHub identity and PAT account.

## Cloudflare authentication

- This workspace uses the dedicated Wrangler profile `ai-economy-ledger`, bound to `/Users/pkv/Documents/GitHub/AI_ECONOMY_LEDGER_WORKSPACE`; both the public and private repositories inherit it.
- All project Wrangler/Cloudflare commands must use this profile. Do not use, log out of, replace, or overwrite the shared/default Wrangler OAuth session; other projects use their own profiles.
- Never commit OAuth credentials or tokens. If Cloudflare auth fails, first verify the named profile and perform a disposable `operations/auth-probe-*` R2 write/read/delete probe before changing credentials.

## PR33 public compatibility bridge

- Private Logical PR33 merged as data-engine PR `#48` at
  `8cb0a68edf178503944f949a28d15baba9d1d9b0`.
- The public compatibility bridge is merged as GitHub PR `#26`.
- The copied public trust contract is `public-trust-admin-review@33.0.0` and
  carries explicit visibility, verified-lane, headline, publication-execution,
  autonomy, certification, decision-key, and reason-code fields.
- Public selectors consume those explicit decisions. They must not infer
  verified or headline eligibility from `trustState` alone or recreate private
  certification logic in the browser.
- `system_validated` and `human_verified` remain visibly distinct. Human
  verification remains attributable-human-only; inactive certification fails
  closed for stronger lanes without suppressing eligible source attribution.
- Fixture transport remains CI-safe and server-only. No live private endpoint,
  hosted migration, secret, deployment, or publication is part of this bridge.
- After the public compatibility PR merges and both repositories verify,
  private `CURRENT_TASK` points to Logical PR34. Do not begin PR34 here.

## Infrastructure observations

- GitHub owner access and push/admin permission were verified on 2026-07-10.
- Cloudflare token, account, active zone, Workers API, and DNS read access were verified on 2026-07-10.
- Supabase Auth, JWKS, and server REST access were verified on 2026-07-10.
- Supabase's legacy anon key is obsolete; prefer the current publishable-key model and configure public access only with explicit RLS.
- The public domain currently has no deployed app origin.
- GitHub PR 1 is the first live workflow proof; its `quality` job passes.
- The project PAT cannot update repository rulesets (`403` without `Administration: write`); do not use another account. The owner manually configured `quality` as a strict required check.
- The ruleset requires one approval. Owner-authored PRs may need the configured administrator bypass until a second maintainer exists; contributor PRs still require owner review.

## Working conventions

- Keep provider calls behind adapters.
- Prefer pure calculation functions and deterministic publication.
- Record unexpected failures and their resolution here when they may recur.
- Never copy raw private handoff files or credentials into repository documentation.
- Follow `docs/DEVELOPMENT_WORKFLOW.md` from scope through PR, CI, merge, and deployment approval.
- Follow `docs/UPDATED_PR_PLAN_AND_CHECKPOINTS.md` for logical PR order, checkpoint gates, and the stop rule before beginning the next PR.

## Foundation learning

- The local bundled pnpm executable is not guaranteed to be on child-shell PATH. `pnpm verify` therefore delegates to a Node orchestrator instead of recursively invoking pnpm.
- The first combined private environment file contained stale values; authoritative component files were synchronized into it after live read-only verification. Never record their values here.
- Repository-managed hooks live in `.githooks`; `pnpm setup` configures them locally without changing global Git settings.
- Git hooks record the Node executable used during setup so checks do not accidentally run under an unrelated system Node version.

## Runtime foundation

- Pinned stack: Next.js 16.2.10, React 19.2.7, TypeScript 6.0.3, ESLint 9.39.4, Tailwind 4.3.2, OpenNext Cloudflare 1.20.1, Wrangler 4.110.0.
- TypeScript 7 was incompatible with the current TypeScript-ESLint parser; ESLint 10 was outside the peer ranges of current React/JSX plugins. Preserve the compatible TypeScript 6 / ESLint 9 pairing until upstream support changes.
- Next.js needs `turbopack.root` fixed to this repository because an unrelated lockfile exists higher in the local filesystem.
- OpenNext invokes `pnpm build` by command name. In the Codex desktop runtime, add the bundled pnpm wrapper directory to PATH for OpenNext commands; standard contributor and CI pnpm installations already do this.
- `pnpm-workspace.yaml` is the pnpm 11 source of truth for approved lifecycle scripts. Do not move the allowlist back into `package.json`.
- `wrangler.toml` has no R2, database, Queue, Workflow, or service bindings yet. The preview smoke runs locally in workerd and does not deploy.

## Data foundation

- Hosted Supabase runs PostgreSQL 17.6; local configuration targets major version 17.
- Canonical data lives in unexposed `ledger`; role data/helpers live in unexposed `private`; only snapshot RPCs live in exposed `api`.
- Reviewer/admin authorization uses `private.app_user_roles` linked to `auth.users`, never user-editable metadata.
- Drizzle schema generates structural SQL into `supabase/migrations`; SQL-only RLS, grants, triggers, and RPCs are reviewed in that same migration history.
- Serverless pooled connections disable prepared statements and cap each Worker isolate at one database connection. Direct connections are migration-only.
- No PR or merge authorizes `supabase db push`; hosted migrations remain a separately approved release action.
- Next.js 16.2.10 still declares vulnerable PostCSS 8.4.31 internally; the repository overrides all PostCSS resolutions to the already-pinned 8.5.16 patched release. Preserve the override until Next.js updates its dependency.
- Hosted project `vupwphakeyvvhaoxuvuw` received migration version `0000` on 2026-07-11. The direct database endpoint required IPv6 from this network, so the apply used the local IPv4 pooler connection from ignored environment files after a dry run confirmed only `0000_ledger_foundation.sql`.
- Post-apply verification on 2026-07-11 confirmed the expected `ledger` tables, `private.app_user_roles`, RLS enablement, zero `anon` table grants, only two `api` RPC grants for `anon`, denied anonymous canonical reads/writes, and a successful read-only health query.

## Roadmap checkpoints

- The July 2026 amendment adds explicit checkpoint PRs: 2.5 Cloudflare/OpenNext preview smoke, 3.5 Supabase remote migration apply, 3.6 roadmap amendment if needed, and 11 production deploy/domain smoke.
- PR 4 now absorbs route skeleton and navigation coverage by default. Re-create a separate logical PR 4.5 only if PR 4 needs to ship in two owner-approved parts.
- Logical PR 4 was merged as GitHub PR `#5`; do not rename internal roadmap scopes to match GitHub numbers.
- PR 5 now absorbs demo import and sample isolation verification by default. Re-create a separate logical PR 5.5 only if PR 5 needs to ship in two owner-approved parts.
- Logical PR 5 owns the sample workbook, CSV import templates, demo import fixtures, and sample isolation validation. It must not add production database writes or a protected admin import flow.
- Logical PR 5 was merged as GitHub PR `#6`; post-merge tracker and PR log state must be updated before any later PR begins.
- PR 7 now absorbs published snapshots and public API by default. Re-create a separate logical PR 7.5 only if PR 7 needs to ship in two owner-approved parts.
- PR 8 now absorbs admin bootstrap and RLS smoke verification by default. Re-create a separate logical PR 8.5 only if PR 8 needs to ship in two owner-approved parts.
- PR 2.5 is currently considered satisfied by PR 2's OpenNext build and workerd HTTP smoke evidence. Re-open a checkpoint if later runtime changes invalidate that evidence.
- PR 3.6 is unnecessary if PR 3.5 merges with `docs/UPDATED_PR_PLAN_AND_CHECKPOINTS.md` and the matching roadmap/tracker/log/decision updates.
- After each PR/checkpoint, stop and report summary, files changed, checks, data/schema impact, deployment impact, security/RLS impact, known risks, and next recommended PR.

## UX foundation

- PR 4 centralizes public/admin route definitions in `src/ui/site-map.ts` and builds navigation and route-directory coverage from that source. Preserve this contract when replacing placeholders with product pages.
- Static UI primitives live in `components/ledger.tsx`; they are Server Components and have no production data or browser-side secret dependency.
- All headline placeholders must retain sample, confidence, freshness, source, and methodology states until PR 7 replaces them with approved published snapshots.
- Admin routes before PR 8 are discoverable static previews only. They must keep the admin access warning and contain no functional write controls or misleading authentication state.
- PR 4 browser verification covered the dashboard at desktop width and the review queue at a 390px mobile viewport. Development-only HMR WebSocket errors occurred when Playwright used `127.0.0.1` against a `localhost` dev origin; production compilation and application responses were unaffected.

## Import template foundation

- PR 5 import templates live under `data/import-templates`; fictional demo rows live under `data/sample/demo-import`.
- The sample workbook is generated at `data/sample/ai_economy_ledger_sample_import.xlsx` from the same demo contract.
- `scripts/import/import-contracts.mjs` is the local validation source for template headers, sample/review-state lockstep, and verified-total exclusion.

## KPI calculation foundation

- PR 6 calculation logic lives in `src/server/modules/kpi/calculations.mjs`.
- KPI totals use fixed-scale decimal arithmetic and return decimal strings.
- Verified KPI totals include only approved, non-sample, numeric observations; excluded rows are reported in diagnostics.
- Low and unscored revenue stay visible in gross AI economic flow but are excluded from net external AI revenue by default.
- Logical PR 6 was merged as GitHub PR `#7`; it changes repository logic and tests only, with no Supabase or Cloudflare production mutation.

## Publication runtime foundation

- PR 7 uses a server-only PostgreSQL adapter for canonical source/claim/observation lineage, then passes flattened rows through pure eligibility and snapshot builders.
- Publishable rows require approved claims and observations, non-sample company/source/document/claim/observation state, and no approved successor revision.
- Snapshots have canonical JSON SHA-256 hashes, explicit versions and generation timestamps, source/observation counts, confidence distribution, and freshness state.
- Snapshot generation persists drafts only. The review/publish transition remains PR 8 scope.
- Public Next.js routes are GET-only and call only the two existing `api` RPCs with a publishable key; service-role and secret keys are absent from the adapter and routes.
- PR 7 makes no schema migration, hosted Supabase write, Cloudflare mutation, production snapshot, or deployment.
- Logical PR 7 was merged as GitHub PR `#8`; it includes the former PR 7.5 checkpoint scope.

## Admin runtime foundation

- PR 8 protects admin routes as dynamic Server Components and evaluates access per request.
- Supabase session verification uses the publishable key against Supabase Auth, then checks `private.app_user_roles` through the server database connection.
- The review queue runtime reads `ledger.review_queue` through `src/server/admin/review-queue.ts`; it does not expose canonical tables to the browser.
- `pnpm admin:bootstrap` grants the first reviewer/admin role only when local private env provides `DATABASE_URL` and `ADMIN_BOOTSTRAP_USER_ID`.
- `pnpm admin:rls-smoke` verifies anonymous denial, unmapped authenticated isolation, and the mapped reviewer path when `RLS_SMOKE_REVIEWER_USER_ID` is configured.
- PR 8 makes no schema migration, hosted Supabase mutation by itself, Cloudflare mutation, production role grant, published snapshot, or deployment.
- Logical PR 8 was merged as GitHub PR `#9`; it includes the former PR 8.5 checkpoint scope.

## Circularity and scenario foundation

- PR 9 circularity analysis changes adjusted flow only through approved, non-sample relationship records linked to exact observations. Graph cycles are reported as signals and do not independently cause deductions.
- Multiple qualifying edges linked to the same observation deduct it once. Gross flow stays visible, and a zero gross denominator produces a null ratio.
- Scenario evaluation sorts explicit assumptions, preserves the baseline, reports deltas, and has no database write or publication capability.
- `ledger.relationships` and `ledger.scenario_runs` are RLS-protected and absent from the anonymous API. After owner approval, hosted project `vupwphakeyvvhaoxuvuw` received `0001_circularity_scenarios.sql` on 2026-07-11 using ignored local private environment values only.
- Post-apply verification confirmed remote history version `0001`, expected `relationships` and `scenario_runs` tables, RLS on both, zero `anon` table grants, only the two intended `api` RPC execute grants for `anon`, denied anonymous REST access to the new tables, denied anonymous writes, and a successful read-only health query.
- Logical PR 9 merged as GitHub PR `#10`; the later hosted apply record closes the remaining production database gap from that PR without changing Cloudflare or publishing any snapshot.

## Production readiness foundation

- PR 10 uses `worker.mjs` as the committed Worker entrypoint. It delegates fetch requests to `.open-next/worker.js` and implements Cloudflare `scheduled` by calling `/api/internal/health` in-process.
- `GET /api/internal/health` is protected by `HEALTHCHECK_TOKEN`, returns `no-store`, uses only publishable Supabase access through the public snapshot RPC adapter, and logs summarized readiness without secrets.
- Readiness states are `ok`, `degraded`, and `down`. Missing runtime config or RPC failure is `down`; no published snapshot or stale snapshot is `degraded`.
- Logical PR 10 merged as GitHub PR `#12`.
- PR 11 production deploy on 2026-07-12 succeeded for Worker upload, runtime secret/var upload, route `aieconomyledger.com/* -> ai-economy-ledger`, and Cron `*/30 * * * *`.
- Hosted Supabase Data API now exposes `api` for the intended public RPCs while `ledger` and `private` remain unexposed.
- Public snapshot RPC calls must include PostgREST `accept-profile: api` and `content-profile: api` headers.
- Cloudflare account workers.dev subdomain `aieconomyledger.workers.dev` was initialized because Cloudflare requires a workers.dev account subdomain before Worker Cron schedules can be attached.
- Production health is expected to be `degraded`, not `down`, until the first real published snapshot exists.
- Logical PR 12 was merged as GitHub PR `#15`; it owns the canonical `www.aieconomyledger.com` redirect and production E2E verification and did not publish a snapshot or mutate Supabase data.
- OpenNext generated-env hardening was merged as GitHub PR `#16` at commit `8d2d634177f762f933d341eb8f81efd01c868ace`. It sanitizes `.open-next/cloudflare/next-env.mjs` after build and scans `.open-next/` output so ignored local artifacts do not retain private credentials.
- Logical PR 12.2 added deterministic sanitizer/scanner regression coverage, exact-value scanning for sensitive environment variables present during build, and an explicit generated-env allowlist for approved browser/public keys only.
- The generated-output secret scan has passed after OpenNext build hardening. Scanner diagnostics must continue to report only file paths and pattern/variable names, never detected secret values.
- Logical PR 13 onward is incubated in private repository `pk-prsnl-git-acct/ai-economy-ledger-data-engine`.
- This public repository must remain independently cloneable, buildable, testable, and deployable without private repository access.
- Only reviewed, redistribution-safe components and published outputs should return from the private data-engine work to the public repository.

## Logical PR 30.1B public trust bridge

- Public PR30.1B is GitHub PR `#25`.
- Private PR30.1A merged in `ai-economy-ledger-data-engine` as GitHub PR `#44`
  at `7fa20b4b669dfc1704201c78aaf3406dbd55cdbb`.
- PR30.1B consumes that contract through
  `src/server/admin/public-trust/contract.ts` and the rights-safe fixture at
  `data/contracts/public-trust/pr30_1a_public_trust_admin_review_contract.json`.
- Admin trust routes are `/admin/review`, `/admin/review/[reviewCaseId]`, and
  `/admin/settings/data-trust`; they reuse `getAdminSession` and
  `private.app_user_roles`.
- Public trust-state rendering lives in `components/ledger.tsx` and must keep
  source-attributed unverified values visibly disclosed and excluded from
  verified-only views.
- Do not add a second auth system, expose service-role/private credentials,
  require live private-engine endpoints for CI, enable publication, mutate
  production infrastructure, or begin Logical PR 31 in PR30.1B.

## Logical PR34 public dataset distribution

- Private Logical PR34 merged as data-engine GitHub PR `#49` at
  `eb353b70bcf80066fd62ff8ef9d03efa4ac5bdd2` and produced release candidate
  `dataset-release:1:5424bda5073c2a1a09cb` with manifest SHA-256
  `30b8a9ccb5687695ef4603b57e57879c3e8718f17b5f5b2cc51d397a59e0c7f3`.
- The public repository consumes only the reviewed, redistribution-safe,
  hash-bound artifact bundle. Its server-only adapter validates the exact
  `@34.0.0` contracts, artifact set, hashes, byte lengths, release membership,
  and publication-disabled gate before serving any bytes.
- Versioned release artifacts use immutable one-year caching and SHA-256 ETags.
  Mutable release indexes and the correction feed use 60-second revalidation.
- The first candidate has 6 latest source-attributed records, 4 human-verified
  records, 60 expected coverage cells, 4 covered cells, 6.67% coverage, and no
  revisions, corrections, sample rows, production publication, Supabase
  mutation, Cloudflare deployment, or private-engine runtime dependency.
- Public code must consume explicit private-engine visibility, verified-lane,
  headline, and publication decisions. It must not recompute private trust or
  autonomy policy, present system validation as human review, or convert absent
  coverage into zero-valued observations.
## Logical PR36 public quality compatibility

- Public PR36 is GitHub PR `#28`, paired with merged private PR `#51`.
- The server-only adapter verifies exact copied contract/report bytes, semantic report hash, and the PR34 release manifest before returning safe summaries.
- `/data/quality` keeps shadow, insufficient-sample, and unmeasurable states visible; `/admin/health` remains protected and adds quality/SLO/drift context.
- The browser does not recompute SLO, drift, suspension, trust, or publication policy.
- No live private transport, external alert, enforcement, deployment, secret, or publication is enabled.

## Logical PR37 public market intelligence

- Public Logical PR37 is GitHub PR `#29`, paired with merged private PR `#52`.
- Private PR37 is GitHub PR `#52`, merged at `2703363f6b444b438b7e1c23704a2845413896e1`.
- The public adapter validates exact contract bytes, analytics manifest, PR34 release trust root, PR36 quality binding, all artifact descriptors/checksums, and the fixed safe artifact set.
- `/market`, `/events`, `/companies`, and `/relationships` render four limited views and honest unavailable states without browser policy recomputation or speculative charts/totals.
- `/api/data/analytics` and `/api/data/analytics/[artifact]` expose safe cache-aware release-candidate data only.
- No live private transport, deployment, publication, hosted migration, secret, DNS, queue, Worker, or production data mutation is enabled.
- PR37 is the final planned logical PR. Do not invent a later logical PR.

## Production activation transport

- Public production activation is GitHub PR `#30`, paired with private data-engine PR `#53` merged at `590aa67c1d60bf0fafc9b8c923dff1b9429d9243`.
- Production uses a server-only Cloudflare service binding and distinct read token; the browser receives neither the token nor private operational payloads.
- Missing or inconsistent release, quality, analytics, artifact, rights, sample, visibility, or lane proof fails closed without substituting embedded fixtures.
- Preview and CI explicitly use embedded mode and require no live endpoint or production credential.

The legacy/unavailable-presentation data-download fallback now reads lane counts from its pinned manifest instead of parsing the complete records files merely to count them. This preserves exact download links while bounding fallback work.

The public methodology now explains paired panels, constant-panel trends, TTM formulas and primary-role company-wide grouping. Its earlier blanket claim that no comparisons or layer totals are calculated is superseded; AI-only market sizing and inferred allocations remain unsupported.
