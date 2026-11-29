/**
 * "Test map": which kinds of test look for which kinds of change, for one gene, and where they
 * overlap. Built only from data the app already has: the NIH Genetic Testing Registry index
 * (methods each lab lists) and the hand-checked broad tests in src/data/labs.ts. Nothing here
 * guesses coverage: when a source does not say, the cell is "unknown" (ask the lab).
 */
import { abilitiesFromGtr, F_SEQ, F_SEQ_PART, F_TARGETED, F_DELDUP } from "./coverage";
import type { GtrGene } from "./gtr";
import type { Abilities, Ability, VariantKind } from "./types";

export type TestKindId = "single" | "panel" | "deldup" | "exome" | "genome" | "cma";

export interface TestMapRow {
  id: TestKindId;
  /** Where the row comes from: the registry, or our hand-checked list. */
  source: "gtr" | "checked";
  /** How many labs (registry) or hand-checked tests are behind the row. 0 means none listed. */
  count: number;
  /** Best ability any test in the row has for each needed kind. */
  cells: Partial<Record<VariantKind, Ability>>;
  /** How many of the row's tests clearly look for each needed kind. */
  yes: Partial<Record<VariantKind, number>>;
}

const RANK: Record<Ability, number> = { yes: 3, partial: 2, unknown: 1, no: 0 };

/** Best of several abilities (yes beats partial beats unknown beats no). */
export function best(list: Ability[]): Ability {
  return list.reduce<Ability>((acc, a) => (RANK[a] > RANK[acc] ? a : acc), list.length ? "no" : "unknown");
}

function rowFrom(id: TestKindId, source: TestMapRow["source"], abilities: Abilities[], needed: VariantKind[]): TestMapRow {
  const cells: TestMapRow["cells"] = {};
  const yes: TestMapRow["yes"] = {};
  for (const k of needed) {
    if (k === "unknown") continue;
    const list = abilities.map((a) => (a as Record<string, Ability | undefined>)[k] ?? "unknown");
    cells[k] = list.length ? best(list) : "unknown";
    yes[k] = list.filter((a) => a === "yes").length;
  }
  return { id, source, count: abilities.length, cells, yes };
}

const SEQ = F_SEQ | F_SEQ_PART | F_TARGETED;

/** Sort registry tests for one gene into single gene tests, panels and deletion/duplication tests (MLPA and similar). */
export function gtrRows(gene: string, data: GtrGene | null, needed: VariantKind[]): TestMapRow[] {
  const single: Abilities[] = [], panel: Abilities[] = [], deldup: Abilities[] = [];
  for (const [, , , flags, geneCount] of data?.t ?? []) {
    const a = abilitiesFromGtr(flags, geneCount, gene);
    if (flags & SEQ) (geneCount === 1 ? single : panel).push(a);
    if (flags & F_DELDUP && !(flags & SEQ)) deldup.push(a);
    else if (!(flags & SEQ)) (geneCount === 1 ? single : panel).push(a);
  }
  return [rowFrom("single", "gtr", single, needed), rowFrom("panel", "gtr", panel, needed), rowFrom("deldup", "gtr", deldup, needed)];
}

/** Hand-checked broad tests (exome, genome, microarray) by type. */
export function broadRows(offers: { type: string; abilities: Abilities }[], needed: VariantKind[], withCma: boolean): TestMapRow[] {
  const ids: TestKindId[] = withCma ? ["exome", "genome", "cma"] : ["exome", "genome"];
  return ids.map((id) => rowFrom(id, "checked", offers.filter((o) => o.type === id).map((o) => o.abilities), needed));
}

/** For each needed kind: which test kinds clearly look for it (overlap when 2 or more, gap when none). */
export function overlaps(rows: TestMapRow[], needed: VariantKind[]): { kind: VariantKind; by: TestKindId[] }[] {
  return needed.filter((k) => k !== "unknown").map((kind) => ({ kind, by: rows.filter((r) => r.count > 0 && r.cells[kind] === "yes").map((r) => r.id) }));
}

/**
 * Labs that list a test for every one of these genes, from the registry index. The index keeps
 * the best test per lab (up to 40 labs a gene), so the count is a lower bound ("at least").
 */
export function labsForAllGenes(data: Record<string, GtrGene | null>, genes: string[]): { perGene: Record<string, number>; all: number } {
  const perGene: Record<string, number> = {};
  let shared: Set<number> | undefined;
  for (const g of genes) {
    const labs = new Set<number>((data[g]?.t ?? []).map((t) => t[1]));
    // `l` is the registry's full lab count for the gene (the shard keeps at most 40 labs).
    perGene[g] = data[g]?.l ?? labs.size;
    const prev: Set<number> | undefined = shared;
    shared = prev ? new Set<number>([...prev].filter((l) => labs.has(l))) : labs;
  }
  return { perGene, all: shared ? shared.size : 0 };
}
