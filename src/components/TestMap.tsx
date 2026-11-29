import { useEffect, useMemo, useState } from "react";
import { msg, t } from "@/i18n";
import { loadGtrGene, type GtrGene } from "@/lib/gtr";
import { broadRows, gtrRows, labsForAllGenes, overlaps, type TestKindId, type TestMapRow } from "@/lib/testMap";
import type { Ability, VariantKind } from "@/lib/types";
import { OFFERS } from "@/data/labs";
import { Section } from "./ui";

/** Short names for the kinds of change, for small screens. */
export const KIND_SHORT: Record<VariantKind, string> = {
  snv: msg("Single-letter change"),
  indel: msg("Small missing or extra piece"),
  exon_cnv: msg("Missing or extra exons"),
  large_cnv: msg("Big missing or extra piece"),
  repeat: msg("Repeat that is too long"),
  mtdna: msg("Mitochondrial DNA change"),
  methylation: msg("Methylation change"),
  d4z4: msg("Short D4Z4 region"),
  unknown: msg("Unknown change"),
};

const ROW_LABEL: Record<TestKindId, string> = {
  single: msg("Single gene test"),
  panel: msg("Gene panel"),
  deldup: msg("Deletion and duplication test (for example MLPA)"),
  exome: msg("Exome"),
  genome: msg("Genome"),
  cma: msg("Chromosomal microarray"),
};

const CELL: Record<Ability, { icon: string; word: string; cls: string }> = {
  yes: { icon: "✓", word: msg("Looks for it"), cls: "bg-yes text-white" },
  partial: { icon: "◐", word: msg("Partly"), cls: "bg-partly text-black" },
  unknown: { icon: "?", word: msg("Not clear"), cls: "bg-white text-foreground border border-border" },
  no: { icon: "✕", word: msg("No"), cls: "bg-no text-white" },
};

const MAX_GENES = 8;

/**
 * Mobile-first picture of the condition: its genes (from the catalogue), the kinds of change that
 * matter, and which kinds of test look for them. Tapping a gene switches the whole page to it.
 */
export function TestMap({ genes, activeGene, onPickGene, gtr, needed, withCma, fromRdp }: {
  genes: string[]; activeGene: string | null; onPickGene: (g: string) => void; gtr: GtrGene | null;
  needed: VariantKind[]; withCma: boolean; fromRdp: boolean;
}) {
  const shown = genes.slice(0, MAX_GENES);
  const [geneData, setGeneData] = useState<Record<string, GtrGene | null>>({});
  useEffect(() => {
    let cancelled = false;
    if (shown.length < 2) return;
    Promise.all(shown.map((g) => loadGtrGene(g).catch(() => null))).then((list) => {
      if (!cancelled) setGeneData(Object.fromEntries(shown.map((g, i) => [g, list[i]])));
    });
    return () => { cancelled = true; };
  }, [shown.join(",")]);

  const kinds = needed.filter((k) => k !== "unknown");
  const rows: TestMapRow[] = useMemo(
    () => [...(activeGene ? gtrRows(activeGene, gtr, kinds) : []), ...broadRows(OFFERS, kinds, withCma)],
    [activeGene, gtr, kinds.join(","), withCma],
  );
  const over = overlaps(rows, kinds);
  const multi = shown.length >= 2 && shown.every((g) => g in geneData) ? labsForAllGenes(geneData, shown) : null;

  if (!genes.length || !kinds.length) return null;
  return (
    <Section id="map" title={t("Test map")} intro={fromRdp ? t("From Rare Disease Planet: the genes linked to this condition, and which kinds of test look for the changes that matter.") : t("The genes linked to this condition, and which kinds of test look for the changes that matter.")}>
      <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
        <h3 className="font-semibold">{genes.length === 1 ? t("Gene linked to this condition") : t("Genes linked to this condition")}</h3>
        {genes.length > 1 && <p className="text-sm text-muted-foreground">{t("Tap a gene to see its tests.")}</p>}
        <ul className="mt-2 flex flex-wrap gap-2" aria-label={t("Genes")}>
          {shown.map((g) => {
            const on = g === activeGene;
            return (
              <li key={g}>
                <button type="button" onClick={() => onPickGene(g)} aria-pressed={on}
                  className={`min-h-11 rounded-full border-2 px-4 py-2 font-semibold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white"}`}>
                  {g}
                  {multi && <span className="ms-2 text-sm font-normal">{t("{{n}} labs", { n: multi.perGene[g] ?? 0 })}</span>}
                </button>
              </li>
            );
          })}
        </ul>
        {genes.length > MAX_GENES && <p className="mt-2 text-sm">{t("Showing {{shown}} of {{total}} genes.", { shown: MAX_GENES, total: genes.length })}</p>}
        {multi && (
          <p className="mt-3 rounded-md bg-accent px-3 py-2 text-[15px]">
            {multi.all > 0
              ? t("Overlap: at least {{n}} labs list tests for all {{genes}} genes above. A panel can look at them together.", { n: multi.all, genes: shown.length })
              : t("We found no lab that lists tests for all {{genes}} genes above. An exome or genome looks at almost all genes at once.", { genes: shown.length })}
          </p>
        )}
      </div>

      <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
        <h3 className="font-semibold">{activeGene ? t("Which tests look for changes in {{gene}}?", { gene: activeGene }) : t("Which tests look for these changes?")}</h3>
        <p className="mt-1 text-sm">{t("Kinds of change that matter here:")} <strong>{kinds.map((k) => t(KIND_SHORT[k])).join(", ")}</strong></p>
        <ul className="mt-3 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className={`rounded-md border border-border p-3 ${r.count === 0 ? "opacity-70" : ""}`} data-row={r.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <span className="font-semibold">{t(ROW_LABEL[r.id])}</span>
                <span className="text-sm text-muted-foreground">
                  {r.source === "gtr"
                    ? (r.count ? t("{{n}} labs in the registry", { n: r.count }) : t("None listed in the registry"))
                    : t("{{n}} hand-checked tests", { n: r.count })}
                </span>
              </div>
              {r.count > 0 && (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {kinds.map((k) => {
                    const n = r.yes[k] ?? 0;
                    // Only a few labs look for it: show it as "partly" so one lab does not paint the row green.
                    const few = r.cells[k] === "yes" && r.count > 1 && n * 2 < r.count;
                    const c = CELL[few ? "partial" : r.cells[k] ?? "unknown"];
                    return (
                      <li key={k} className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm ${c.cls}`}>
                        <span aria-hidden="true">{c.icon}</span>
                        <span>{t(KIND_SHORT[k])}: {r.cells[k] === "yes" && r.count > 1 ? t("{{n}} of {{total}} look for it", { n, total: r.count }) : t(c.word)}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <h4 className="mt-4 font-semibold">{t("Where tests overlap")}</h4>
        <ul className="mt-1 space-y-1 text-[15px]">
          {over.map(({ kind, by }) => (
            <li key={kind}>
              <strong>{t(KIND_SHORT[kind])}:</strong>{" "}
              {by.length ? t("looked for by {{tests}}", { tests: by.map((id) => t(ROW_LABEL[id])).join(", ") }) : t("no kind of test here clearly looks for this. Ask a genetics clinic or the lab.")}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">{t("From the methods labs list in the NIH Genetic Testing Registry and our hand-checked tests. 'Not clear' means the source does not say. Always check with the lab.")}</p>
      </div>
    </Section>
  );
}
