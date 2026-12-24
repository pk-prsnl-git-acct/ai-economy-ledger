import "server-only";

import { getActivePresentation, readPresentationArtifact } from "@/src/server/data-releases/presentation";
import type { Tranche4Observation } from "./candidate-contract";
import type { Tranche4PreviewModel } from "./preview-model";
import type { Release11ObservationPage } from "./production-presentation";

export async function getTranche4ProductionModelIfActive(scope: "summary" | "trends" | { company: string } = "summary") {
  const active = await getActivePresentation();
  if (!active) return null;
  const summary = await readPresentationArtifact<Tranche4PreviewModel>(active, "presentation-summary.json");
  if (scope === "summary") return { releaseId: active.index.binding.releaseId, model: summary };
  let name = "presentation-trends.json";
  if (typeof scope === "object") {
    if (!/^entity:company:[a-z0-9-]+$/.test(scope.company) || !summary.entities.some((entity) => entity.entityKey === scope.company)) return null;
    name = `presentation-company-${scope.company.split(":").at(-1)}.json`;
  }
  const detail = await readPresentationArtifact<Pick<Tranche4PreviewModel, "histories" | "interimHistory" | "observations">>(active, name);
  return { releaseId: active.index.binding.releaseId, model: { ...summary, ...detail } };
}

export async function getTranche4ProductionObservationPageIfActive(page: number, query: string) {
  const active = await getActivePresentation();
  if (!active) return null;
  const { index } = active;
  const normalizedQuery = query.trim().toLowerCase().slice(0, 200);
  const search = normalizedQuery ? await readPresentationArtifact<Array<{ index: number; search: string }>>(active, "presentation-search-index.json") : null;
  const matches = search?.filter((entry) => entry.search.includes(normalizedQuery)).map((entry) => entry.index);
  const matched = matches?.length ?? index.binding.observationCount;
  const pageCount = Math.max(1, Math.ceil(matched / index.pageSize));
  const activePage = Math.min(Math.max(Number.isSafeInteger(page) ? page : 1, 1), pageCount);
  const offset = (activePage - 1) * index.pageSize;
  const selected = matches ? matches.slice(offset, offset + index.pageSize) : Array.from({ length: Math.min(index.pageSize, matched - offset) }, (_, position) => offset + position);
  const grouped = new Map<number, number[]>();
  for (const position of selected) {
    const sourcePage = Math.floor(position / index.pageSize);
    grouped.set(sourcePage, [...(grouped.get(sourcePage) ?? []), position % index.pageSize]);
  }
  const rows: Tranche4Observation[] = [];
  for (const [sourcePage, positions] of grouped) {
    const source = await readPresentationArtifact<Tranche4Observation[]>(active, index.pages[sourcePage].path);
    for (const position of positions) rows.push(source[position]);
  }
  const result: Release11ObservationPage = { rows, total: index.binding.observationCount, matched, page: activePage, pageCount, query: normalizedQuery };
  return { releaseId: index.binding.releaseId, result };
}
