import type { ReleaseChange } from "./reader";

export const xml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
export function changeSummary(change: ReleaseChange) {
  const names = [...new Set(change.added.map((row) => row.displayName))].sort();
  return `${change.counts.added} figures added, ${change.counts.removed} removed and ${change.counts.valueChanged} amounts changed.${names.length ? ` New figures: ${names.join(", ")}.` : ""}`;
}
