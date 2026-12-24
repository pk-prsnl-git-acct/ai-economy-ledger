"use client";

import type React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Route } from "next";

import { CopyButton } from "@/components/copy-button";
import type { ProductCompany } from "@/src/server/product-reset/analytics";
import type { CompanyGrowth, MetricKey } from "@/src/server/release-insights/reader";
import { companyHref, resolveCompanyKey } from "@/src/ui/company-slugs";
import { changePercent, layerName, reasonText, sharePercent } from "@/src/ui/product-format";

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

export function ProductCompanyComparison({ companies, growth }: { companies: ProductCompany[]; growth: CompanyGrowth[] | null }) {
  const defaults = companies.slice().sort((a, b) => Number(b.metrics.ttmRevenue.value ?? 0) - Number(a.metrics.ttmRevenue.value ?? 0)).slice(0, 4).map((item) => item.entityKey);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get("companies");
  const parts = requested === null ? [] : requested.split(",").map((part) => part.trim()).filter(Boolean);
  const known = [...new Set(parts.flatMap((part) => { const key = resolveCompanyKey(part); return key && companies.some((company) => company.entityKey === key) ? [key] : []; }))];
  const selected = requested === null ? defaults : known.slice(0, 4);
  const notices = [parts.length > known.length ? "The link included a repeated or unknown company, which was skipped." : "", known.length > 4 ? "Only the first four companies are shown." : ""].filter(Boolean);
  const toggle = (key: string) => {
    const next = selected.includes(key) ? selected.filter((item) => item !== key) : [...selected, key].slice(0, 4);
    const params = new URLSearchParams(searchParams.toString());
    params.set("companies", next.map((item) => item.split(":").at(-1)).join(","));
    router.replace(`${pathname}?${params}` as Route, { scroll: false });
  };
  const active = selected.map((key) => companies.find((item) => item.entityKey === key)).filter(Boolean) as ProductCompany[];
  const cell = (company: ProductCompany, metric: MetricKey, kind: "quarterYoY" | "ytdYoY") => {
    const value = growth?.find((item) => item.entityKey === company.entityKey)?.metrics[metric][kind];
    return <td key={company.entityKey}>{value?.status === "available" ? <>{changePercent(value.percent)}<small>ended {value.currentPeriodEnd}</small></> : <>Unavailable<small>{reasonText(value?.reason)}</small></>}</td>;
  };
  const row = (label: string, render: (company: ProductCompany) => React.ReactNode) => <tr key={label}><th scope="row">{label}</th>{active.map((company) => <td key={company.entityKey}>{render(company)}</td>)}</tr>;
  return <><fieldset className="pr-company-picker"><legend>Select up to four companies</legend>{companies.map((company) => <label key={company.entityKey}><input type="checkbox" checked={selected.includes(company.entityKey)} disabled={!selected.includes(company.entityKey) && selected.length >= 4} onChange={() => toggle(company.entityKey)} />{company.displayName}</label>)}</fieldset>
    <p className="pr-small" role="status">{notices.join(" ")}</p><CopyButton label="Copy link to this comparison" />
    {active.length ? <div className="pr-table-scroll" tabIndex={0} role="region" aria-label="Selected company comparison; horizontally scrollable on narrow screens"><table className="pr-comparison-table"><thead><tr><th scope="col">Metric</th>{active.map((company) => <th scope="col" key={company.entityKey}><Link href={companyHref(company.entityKey) as Route}>{company.displayName}</Link></th>)}</tr></thead><tbody>
      {row("Primary layer", (company) => layerName(company.primaryLayer))}
      <tr className="pr-group"><th scope="rowgroup" colSpan={active.length + 1}>Shared window: 12 months, same reporting quarter for everyone</th></tr>
      {row("Revenue", (company) => compact(company.metrics.ttmRevenue.value))}
      {row("Revenue change, year over year", (company) => changePercent(company.metrics.revenueYoyGrowth.percent))}
      {row("Capital spending", (company) => compact(company.metrics.ttmCapex.value))}
      {row("Capital spending / revenue", (company) => sharePercent(company.metrics.ttmCapexIntensity.percent))}
      {row("R&D", (company) => compact(company.metrics.ttmResearchAndDevelopment.value))}
      {row("R&D / revenue", (company) => sharePercent(company.metrics.ttmResearchAndDevelopmentIntensity.percent))}
      {growth ? <><tr className="pr-group"><th scope="rowgroup" colSpan={active.length + 1}>Newest reported periods: end dates can differ</th></tr>
        <tr><th scope="row">Quarterly revenue change, year over year</th>{active.map((company) => cell(company, "revenue", "quarterYoY"))}</tr>
        <tr><th scope="row">Year-to-date capital spending change</th>{active.map((company) => cell(company, "capital_expenditure", "ytdYoY"))}</tr></> : null}
    </tbody></table></div> : <p className="pr-small">Choose at least one company to compare.</p>}</>;
}
