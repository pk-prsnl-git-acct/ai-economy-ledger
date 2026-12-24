import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";

import { adminRoutes, plannedCoverageRoutes, publicRoutes, type RouteDefinition } from "@/src/ui/site-map";
import type { PublicTrustRecord } from "@/src/server/admin/public-trust/contract";

export function AppShell({ children, admin = false, variant = "default" }: { children: ReactNode; admin?: boolean; variant?: "default" | "product" }) {
  return (
    <div className={`app-shell ${variant === "product" ? "product-shell" : ""}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <TopNav admin={admin} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <footer className="site-footer">
        <span>AI Economy Ledger · Source-linked AI economy intelligence</span>
        <span><Link href={"/sources" as Route}>Sources</Link> · <Link href={"/methodology" as Route}>Methodology</Link> · Release-bound public data · No investment advice</span>
      </footer>
    </div>
  );
}

export function TopNav({ admin = false }: { admin?: boolean }) {
  const routes = admin ? adminRoutes : publicRoutes;
  const primaryRoutes = admin
    ? routes.slice(0, 4)
    : ["/", "/changes", "/market", "/companies", "/ai-stack", "/data"].map((href) => routes.find((route) => route.href === href)!);

  return (
    <header className="top-nav">
      <Link className="brand" aria-label={admin ? "AI Economy Ledger admin" : "AI Economy Ledger"} href={(admin ? "/admin" : "/") as Route}>
        <span className="logo-mark" aria-hidden="true">AL</span>
        <span>AI Economy Ledger</span>
      </Link>
      <nav className="nav-links" aria-label={admin ? "Admin navigation" : "Primary navigation"}>
        {primaryRoutes.map((route) => <Link href={route.href as Route} key={route.href}>{route.label}</Link>)}
      </nav>
      {!admin && <details className="mobile-nav"><summary aria-label="Open navigation">Menu</summary><nav aria-label="Mobile primary navigation">{primaryRoutes.map((route) => <Link href={route.href as Route} key={route.href}>{route.label}</Link>)}<Link href={"/observations" as Route}>Data Explorer</Link></nav></details>}
      <Link className="nav-action" href={(admin ? "/" : "/observations") as Route}>{admin ? "Public ledger" : "Data Explorer"}</Link>
    </header>
  );
}

export function HeroSection({ route, aside }: { route: RouteDefinition; aside?: ReactNode }) {
  return (
    <section className="hero-grid">
      <div className="hero-copy">
        <p className="eyebrow">{route.eyebrow}</p>
        <h1>{route.title}</h1>
        <p className="lede">{route.description}</p>
      </div>
      {aside && <aside>{aside}</aside>}
    </section>
  );
}

export function SampleDataWarning() {
  return (
    <section className="warning-banner" aria-label="Sample data warning">
      <strong>Sample interface only</strong>
      <span>All figures and records below are fictional placeholders. They are excluded from verified totals and are not financial claims.</span>
    </section>
  );
}

export function AdminAccessWarning() {
  return (
    <section className="warning-banner admin-warning" aria-label="Admin access warning">
      <strong>Static admin preview</strong>
      <span>Authentication and write actions are intentionally unavailable until the protected admin workflow is implemented in PR 8.</span>
    </section>
  );
}

export function ConfidenceBadge({ level = "Prototype" }: { level?: "High" | "Medium" | "Low" | "Prototype" }) {
  return <span className={`badge badge-${level.toLowerCase()}`}>{level}</span>;
}

export function FreshnessBadge({ label = "Sample · not updated" }: { label?: string }) {
  return <span className="badge badge-freshness">{label}</span>;
}

export function TrustStateBadge({ record }: { record: PublicTrustRecord }) {
  const label = record.conflictStatus !== "none"
    ? "Conflict detected"
    : record.trustState === "human_verified"
      ? "Human verified"
      : record.trustState === "system_validated"
        ? "System validated"
        : record.trustState === "superseded"
          ? "Superseded / historical"
          : "Source-attributed — not yet human verified";
  return <span className={`badge trust-badge trust-${record.conflictStatus !== "none" ? "conflict" : record.trustState}`}>{label}</span>;
}

export function AutonomyBadge({ record }: { record: PublicTrustRecord }) {
  const inactiveCertification = ["suspended", "expired", "revoked"].includes(record.certificationState);
  const label = inactiveCertification
    ? `Certification ${record.certificationState}`
    : record.autonomyLevel === "certified_system_validation"
      ? "Certified system validation"
      : record.autonomyLevel.replaceAll("_", " ");
  return <span className={`badge autonomy-badge autonomy-${inactiveCertification ? "blocked" : record.certificationState}`}>{label}</span>;
}

export function TrustDecisionSummary({ record }: { record: PublicTrustRecord }) {
  const decisions = [
    ["Visible", record.publicVisibilityEligible],
    ["Verified lane", record.verifiedLaneEligible],
    ["Headline", record.headlineEligible],
    ["Publish", record.publicationExecutionEligible],
  ] as const;
  return (
    <div className="decision-stack" aria-label="Private engine eligibility decisions">
      {decisions.map(([label, enabled]) => (
        <span className={`decision-pill decision-${enabled ? "yes" : "no"}`} key={label}>
          <span aria-hidden="true">{enabled ? "Yes" : "No"}</span> {label}
        </span>
      ))}
    </div>
  );
}

export function SourceLink({ href = "/sources", children = "View sources" }: { href?: string; children?: ReactNode }) {
  return <Link className="source-link" href={href as Route}>{children} <span aria-hidden="true">↗</span></Link>;
}

export function KpiCard({ label, value, tone = "cyan" }: { label: string; value: string; tone?: "cyan" | "violet" | "amber" | "green" }) {
  return (
    <article className={`panel kpi-card tone-${tone}`}>
      <p className="panel-label">{label}</p>
      <p className="kpi-value">{value}</p>
      <div className="badge-row"><ConfidenceBadge /><FreshnessBadge /></div>
      <dl className="kpi-details">
        <div><dt>Confirmed / estimated</dt><dd>— / sample</dd></div>
        <div><dt>Adjustment</dt><dd>Not calculated</dd></div>
        <div><dt>Sources</dt><dd>0 verified</dd></div>
        <div><dt>Methodology</dt><dd>Preview v0</dd></div>
      </dl>
      <SourceLink />
    </article>
  );
}

export function DataQualityPanel() {
  return (
    <article className="panel quality-panel">
      <div><p className="panel-label">Data-quality state</p><p className="quality-score">Prototype</p></div>
      <dl>
        <div><dt>Verified metrics</dt><dd>0</dd></div>
        <div><dt>Sample records</dt><dd>Clearly labelled</dd></div>
        <div><dt>Production connection</dt><dd>Off</dd></div>
      </dl>
    </article>
  );
}

export function FinancialChartCard({ title, variant = "line" }: { title: string; variant?: "line" | "bars" }) {
  return (
    <article className="panel chart-card">
      <div className="panel-heading"><div><p className="panel-label">Illustrative view</p><h2>{title}</h2></div><FreshnessBadge /></div>
      <div className={`mock-chart mock-chart-${variant}`} aria-label={`${title}, placeholder chart`} role="img">
        {variant === "bars" ? <><i /><i /><i /><i /></> : <><span /><b /></>}
      </div>
      <p className="chart-caption">Layout placeholder only · no underlying financial series</p>
    </article>
  );
}

export function DataTable({ title = "Illustrative company ledger" }: { title?: string }) {
  const rows = [
    ["Open model lab placeholder", "Foundation model", "Sample", "Medium"],
    ["Cloud infrastructure placeholder", "Cloud", "Sample", "High"],
    ["GPU supplier placeholder", "Chips", "Sample", "High"],
    ["AI application placeholder", "Application", "Sample", "Low"]
  ];
  return (
    <section className="panel table-panel">
      <div className="panel-heading"><div><p className="panel-label">Sample records</p><h2>{title}</h2></div><SourceLink /></div>
      <div className="table-scroll"><table><thead><tr><th>Company</th><th>Segment</th><th>Value state</th><th>Confidence</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div>
    </section>
  );
}

export function PublicTrustLedger({ records, verifiedRecords, headlineCount }: { records: PublicTrustRecord[]; verifiedRecords: PublicTrustRecord[]; headlineCount: number }) {
  const humanVerifiedCount = verifiedRecords.filter((record) => record.trustState === "human_verified").length;
  const systemValidatedCount = verifiedRecords.filter((record) => record.trustState === "system_validated").length;
  return (
    <section className="panel table-panel trust-ledger" aria-labelledby="public-trust-heading">
      <div className="panel-heading">
        <div>
          <p className="panel-label">Progressive trust preview</p>
          <h2 id="public-trust-heading">Source-attributed values stay visibly labelled</h2>
        </div>
        <FreshnessBadge label={`${headlineCount} headline-safe records`} />
      </div>
      <p className="admin-muted">
        Latest/source-attributed views may show unverified data with source attribution. The verified lane follows explicit private-engine decisions: {humanVerifiedCount} human verified and {systemValidatedCount} system validated. These states remain distinct.
      </p>
      <div className="table-scroll">
        <table>
          <caption className="sr-only">Public trust-state records</caption>
          <thead>
            <tr>
              <th>Company</th>
              <th>Metric</th>
              <th>Value</th>
              <th>Trust state</th>
              <th>Decision</th>
              <th>Source</th>
              <th>Disclosure</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.stableRecordId}>
                <td>{record.entity.displayName}</td>
                <td>{record.metric.displayLabel}</td>
                <td>{record.value} {record.unit}</td>
                <td><div className="trust-context"><TrustStateBadge record={record} /><AutonomyBadge record={record} /></div></td>
                <td><TrustDecisionSummary record={record} /></td>
                <td><SourceLink href={record.source.url}>{record.source.name}</SourceLink><br /><span className="cell-muted">{record.source.filingOrPublicationDate}</span></td>
                <td>{record.disclosure.label}<br /><span className="cell-muted">Updated {record.lastUpdatedAt.slice(0, 10)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function PlaceholderPage({ route }: { route: RouteDefinition }) {
  return (
    <AppShell>
      <HeroSection route={route} aside={<DataQualityPanel />} />
      <SampleDataWarning />
      <section className="placeholder-grid">
        <article className="panel placeholder-panel"><p className="panel-label">Planned surface</p><h2>{route.label} analysis</h2><p>This route is intentionally present before its data model and calculations are connected.</p></article>
        <article className="panel placeholder-panel"><p className="panel-label">Trust contract</p><h2>Evidence stays attached</h2><p>Future values will show source count, confidence, freshness, sample state, and methodology version.</p></article>
      </section>
      <RouteDirectory routes={publicRoutes} />
    </AppShell>
  );
}

export function UnavailableCoveragePage({ route, blocker, coverage }: { route: RouteDefinition; blocker: string; coverage: string }) {
  return <AppShell><HeroSection route={route} /><section className="panel unavailable-coverage" aria-labelledby="unavailable-coverage-heading"><p className="panel-label">Not yet supported by this release</p><h2 id="unavailable-coverage-heading">{route.label} remains unavailable.</h2><p>This release contains source-attributed company observations, but not the evidence required to support this section without inventing values, relationships, or totals.</p><dl className="detail-list"><div><dt>Current blocker</dt><dd>{blocker}</dd></div><div><dt>Relevant coverage</dt><dd>{coverage}</dd></div><div><dt>Current release</dt><dd>Release 1 · source-attributed only</dd></div></dl><div className="unavailable-actions"><Link className="source-link" href="/events">View available observations →</Link><Link className="source-link" href="/sources">Inspect sources →</Link><Link className="source-link" href="/methodology">Read methodology →</Link></div></section><RouteDirectory routes={publicRoutes} /></AppShell>;
}

export function AdminPlaceholderPage({ route, reviewQueue = false }: { route: RouteDefinition; reviewQueue?: boolean }) {
  return (
    <AppShell admin>
      <HeroSection route={route} aside={<DataQualityPanel />} />
      <AdminAccessWarning />
      {reviewQueue ? <ReviewQueuePreview /> : <section className="placeholder-grid"><article className="panel placeholder-panel"><p className="panel-label">Future protected tool</p><h2>{route.label}</h2><p>No session, write control, or production data connection exists on this static route.</p></article><article className="panel placeholder-panel"><p className="panel-label">Security boundary</p><h2>Server-authorized later</h2><p>PR 8 will add authentication, role checks, RLS smoke tests, and the first-admin runbook.</p></article></section>}
      <RouteDirectory routes={adminRoutes} admin />
    </AppShell>
  );
}

export function ReviewQueuePreview() {
  const items = ["Cloud commitment placeholder", "Infrastructure allocation placeholder", "Application ARR placeholder"];
  return <section className="panel queue-panel"><div className="panel-heading"><div><p className="panel-label">Pending claims · sample</p><h2>Review queue preview</h2></div><ConfidenceBadge level="Prototype" /></div>{items.map((item) => <article className="queue-item" key={item}><div><strong>{item}</strong><p>Source-linked claim · sample record · no write action</p></div><span className="disabled-action">Review unavailable</span></article>)}</section>;
}

export function RouteDirectory({ routes, admin = false }: { routes: readonly RouteDefinition[]; admin?: boolean }) {
  const liveRoutes = admin ? routes : routes.filter((route) => !plannedCoverageRoutes.includes(route.href as typeof plannedCoverageRoutes[number]));
  const plannedRoutes = admin ? [] : routes.filter((route) => plannedCoverageRoutes.includes(route.href as typeof plannedCoverageRoutes[number]));
  return <section className="route-directory" aria-label={admin ? "All admin routes" : "Public route directory"}><p className="panel-label">{admin ? "Admin route map" : "Explore available coverage"}</p><div>{liveRoutes.map((route) => <Link href={route.href as Route} key={route.href}>{route.label}<span aria-hidden="true">→</span></Link>)}</div>{plannedRoutes.length > 0 && <><p className="panel-label planned-route-heading">Planned coverage</p><div>{plannedRoutes.map((route) => <Link href={route.href as Route} key={route.href}>{route.label}<span aria-hidden="true">→</span></Link>)}</div></>}</section>;
}
