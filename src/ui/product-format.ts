export function compactUsd(value: string | number | null | undefined) {
  if (value == null || !Number.isFinite(Number(value))) return "Unavailable";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(Number(value));
}
export const changePercent = (value: number | null | undefined) => value == null ? "Unavailable" : `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
export const sharePercent = (value: number | null | undefined) => value == null ? "Unavailable" : `${value.toFixed(1)}%`;

export const metricNames = { revenue: "Revenue", capital_expenditure: "Capital spending", research_and_development: "R&D" } as const;
export const periodNames: Record<string, string> = { annual: "Fiscal year", quarter: "Single quarter", ytd_interim: "Year to date" };

const reasons: Record<string, string> = {
  no_reported_period: "Not reported for this period type",
  prior_year_period_missing: "No matching period a year earlier",
  prior_year_window_missing: "No comparable 12 months a year earlier",
  previous_quarter_not_separately_reported: "Previous quarter was not reported on its own",
  prior_value_zero_or_negative: "Earlier value was zero or negative",
  source_concept_differs: "The two periods use different reporting tags",
  measurement_scope_differs: "The two periods measure different things",
  currency_or_unit_differs: "Currency or unit differs",
  period_length_differs: "Period lengths differ",
  no_period_in_window: "No eligible period in this window",
  capex_formula_periods_missing: "Periods needed for a 12-month total are missing"
};
export const reasonText = (reason: string | undefined) => (reason && reasons[reason]) ?? "Not enough comparable data";
export const releaseNumber = (releaseId: string) => `Release ${releaseId.split(":")[1]}`;
export const layerName = (value: string) => value.split("_").map((word) => word === "ai" ? "AI" : word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
