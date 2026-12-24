"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";

import type { ProductCompany } from "@/src/server/product-reset/analytics";

const metricOptions = [["revenue", "Revenue"], ["capital_expenditure", "Capex"], ["research_and_development", "R&D"]] as const;
function compact(value: string | null | undefined) {
  if (value == null) return "Unavailable";
  const numeric = Number(value);
  const absolute = Math.abs(numeric);
  const [divisor, suffix] = absolute >= 1e12 ? [1e12, "T"] : absolute >= 1e9 ? [1e9, "B"] : absolute >= 1e6 ? [1e6, "M"] : absolute >= 1e3 ? [1e3, "K"] : [1, ""];
  const scaled = numeric / divisor;
  const digits = Math.abs(scaled) >= 100 ? 0 : Math.abs(scaled) >= 10 ? 1 : 2;
  const amount = scaled.toFixed(digits).replace(/\.0+$|(?<=\.[0-9])0+$/, "");
  return numeric < 0 ? `-$${Math.abs(Number(amount))}${suffix}` : `$${amount}${suffix}`;
}
function percent(value: number | undefined) { return value == null ? "Unavailable" : `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`; }

export function ProductTrendExplorer({ companies, commonQuarter }: { companies: ProductCompany[]; commonQuarter: string }) {
  const [metric, setMetric] = useState<(typeof metricOptions)[number][0]>("revenue");
  const years = [...new Set(companies.flatMap((company) => company.annualHistory[metric]?.map((entry) => entry.fiscalYear) ?? []))].sort().slice(-5);
  const annual = years.map((year) => {
    const reported = companies.flatMap((company) => company.annualHistory[metric]?.filter((entry) => entry.fiscalYear === year) ?? []);
    return { year, value: reported.length ? reported.reduce((sum, entry) => sum + Number(entry.value), 0) : null, validCompanies: reported.length };
  });
  const ttmKey = metric === "revenue" ? "ttmRevenue" : metric === "capital_expenditure" ? "ttmCapex" : "ttmResearchAndDevelopment";
  const availableTtm = companies.filter((company) => company.metrics[ttmKey].value !== null);
  const ttmValue = availableTtm.length ? availableTtm.reduce((sum, company) => sum + Number(company.metrics[ttmKey].value), 0) : null;
  const max = Math.max(...annual.flatMap((entry) => entry.value === null ? [] : [entry.value]), 1);
  const points = annual.flatMap((entry, index) => entry.value === null ? [] : [{ ...entry, x: 56 + index * (840 / Math.max(annual.length - 1, 1)), y: 292 - (entry.value / max) * 222 }]);
  const label = metricOptions.find(([key]) => key === metric)?.[1];
  return <div className="pr-chart-shell">
    <div className="pr-chart-toolbar"><div><strong>Annual fiscal history</strong><span>Company-wide tracked cohort</span></div><div className="pr-tabs" role="group" aria-label="Select trend metric">{metricOptions.map(([key, text]) => <button aria-pressed={metric === key} className={metric === key ? "active" : ""} key={key} onClick={() => setMetric(key)}>{text}</button>)}</div></div>
    <div className="pr-chart-scroll" tabIndex={0} aria-label={`${label} cohort trend chart; horizontally scrollable on narrow screens`}>
      <svg viewBox="0 0 960 350" role="img" aria-label={`${label} annual company-wide observations with coverage shown in the data table`}>
        {[80, 150, 220, 290].map((y) => <line key={y} x1="48" x2="930" y1={y} y2={y} />)}
        <polyline points={points.map((point) => `${point.x},${point.y}`).join(" ")} />
        {points.map((point) => <g key={point.year}><circle cx={point.x} cy={point.y} r="5" /><text x={point.x} y={point.y - 16}>{compact(String(point.value))}</text><text x={point.x} y="326">FY{point.year}</text></g>)}
      </svg>
    </div>
    <details><summary>Annual values and coverage</summary><table><caption>{label} across the tracked cohort</caption><thead><tr><th>Fiscal year</th><th>Company-wide amount</th><th>Companies with observations</th></tr></thead><tbody>{annual.map((entry) => <tr key={entry.year}><th>{entry.year}</th><td>{compact(entry.value === null ? null : String(entry.value))}</td><td>{entry.validCompanies} / {companies.length}</td></tr>)}</tbody></table></details>
    <p className="pr-chart-note">{commonQuarter} TTM {label} {compact(ttmValue === null ? null : String(ttmValue))} · {availableTtm.length} / {companies.length} companies with valid inputs.</p>
    <p className="pr-chart-note">{metric === "capital_expenditure" ? "Company-wide Capex, not AI-specific spending. TTM uses the versioned annual-plus-YTD method only where valid." : `Unavailable ${label} observations retain their coverage gaps.`}</p>
  </div>;
}

export function ProductCompanyComparison({ companies }: { companies: ProductCompany[] }) {
  const defaults = companies.slice().sort((a, b) => Number(b.metrics.ttmRevenue.value ?? 0) - Number(a.metrics.ttmRevenue.value ?? 0)).slice(0, 4).map((item) => item.entityKey);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get("companies");
  const selected = requested === null ? defaults : [...new Set(requested.split(","))].filter((key) => companies.some((company) => company.entityKey === key)).slice(0, 4);
  const toggle = (key: string) => {
    const next = selected.includes(key) ? selected.filter((item) => item !== key) : [...selected, key].slice(0, 4);
    const params = new URLSearchParams(searchParams.toString());
    params.set("companies", next.join(","));
    router.replace(`${pathname}?${params}` as Route, { scroll: false });
  };
  const active = selected.map((key) => companies.find((item) => item.entityKey === key)).filter(Boolean) as ProductCompany[];
  return <><fieldset className="pr-company-picker"><legend>Select up to four companies</legend>{companies.map((company) => <label key={company.entityKey}><input type="checkbox" checked={selected.includes(company.entityKey)} disabled={!selected.includes(company.entityKey) && selected.length >= 4} onChange={() => toggle(company.entityKey)} />{company.displayName}</label>)}</fieldset><div className="pr-table-scroll" tabIndex={0} aria-label="Selected company comparison; horizontally scrollable on narrow screens"><table className="pr-comparison-table"><thead><tr><th>Metric</th>{active.map((company) => <th key={company.entityKey}>{company.displayName}</th>)}</tr></thead><tbody><tr><th>Primary layer</th>{active.map((company) => <td key={company.entityKey}>{company.primaryLayer.replaceAll("_", " ")}</td>)}</tr><tr><th>TTM Revenue</th>{active.map((company) => <td key={company.entityKey}>{compact(company.metrics.ttmRevenue.value)}</td>)}</tr><tr><th>Revenue growth</th>{active.map((company) => <td key={company.entityKey}>{percent(company.metrics.revenueYoyGrowth.percent)}</td>)}</tr><tr><th>TTM Capex</th>{active.map((company) => <td key={company.entityKey}>{compact(company.metrics.ttmCapex.value)}</td>)}</tr><tr><th>Capex intensity</th>{active.map((company) => <td key={company.entityKey}>{percent(company.metrics.ttmCapexIntensity.percent)}</td>)}</tr><tr><th>TTM R&D</th>{active.map((company) => <td key={company.entityKey}>{compact(company.metrics.ttmResearchAndDevelopment.value)}</td>)}</tr><tr><th>R&D intensity</th>{active.map((company) => <td key={company.entityKey}>{percent(company.metrics.ttmResearchAndDevelopmentIntensity.percent)}</td>)}</tr><tr><th>Profile</th>{active.map((company) => <td key={company.entityKey}><Link href={`/companies/${encodeURIComponent(company.entityKey)}`}>Open →</Link></td>)}</tr></tbody></table></div></>;
}
