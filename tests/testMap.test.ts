import { describe, expect, it } from "vitest";
import { best, broadRows, gtrRows, labsForAllGenes, overlaps } from "../src/lib/testMap";
import { F_SEQ, F_DELDUP } from "../src/lib/coverage";
import type { GtrGene, GtrTest } from "../src/lib/gtr";

const gene = (tests: GtrTest[]): GtrGene => ({ n: tests.length, l: tests.length, c: [], cap: {}, t: tests });

describe("test map", () => {
  it("picks the best ability", () => {
    expect(best(["no", "unknown", "partial"])).toBe("partial");
    expect(best(["no", "yes"])).toBe("yes");
    expect(best([])).toBe("unknown");
  });
  it("sorts registry tests into single gene, panel and deletion/duplication rows", () => {
    const data = gene([
      ["A", 0, "DMD sequencing", F_SEQ, 1, "2026-01-01"],
      ["B", 1, "DMD MLPA", F_DELDUP, 1, "2026-01-01"],
      ["C", 2, "Muscle panel", F_SEQ | F_DELDUP, 120, "2026-01-01"],
    ]);
    const rows = gtrRows("DMD", data, ["exon_cnv", "snv"]);
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    expect(by.single.count).toBe(1);
    expect(by.single.cells).toEqual({ exon_cnv: "unknown", snv: "yes" });
    expect(by.deldup.count).toBe(1);
    expect(by.deldup.cells.exon_cnv).toBe("yes");
    expect(by.panel.cells).toEqual({ exon_cnv: "yes", snv: "yes" });
    expect(by.single.yes).toEqual({ exon_cnv: 0, snv: 1 });
  });
  it("marks a row with no tests as unknown, never yes", () => {
    const rows = gtrRows("X", null, ["snv"]);
    expect(rows.every((r) => r.count === 0 && r.cells.snv === "unknown")).toBe(true);
  });
  it("uses hand-checked abilities for broad tests", () => {
    const rows = broadRows([{ type: "exome", abilities: { snv: "yes", repeat: "no" } }, { type: "genome", abilities: { snv: "yes" } }], ["snv", "repeat"], false);
    expect(rows.map((r) => r.id)).toEqual(["exome", "genome"]);
    expect(rows[0].cells).toEqual({ snv: "yes", repeat: "no" });
    expect(rows[1].cells.repeat).toBe("unknown");
  });
  it("finds overlaps and gaps", () => {
    const rows = [...gtrRows("DMD", gene([["A", 0, "x", F_SEQ, 1, "d"]]), ["snv", "repeat"]), ...broadRows([{ type: "exome", abilities: { snv: "yes" } }], ["snv", "repeat"], false)];
    expect(overlaps(rows, ["snv", "repeat"])).toEqual([{ kind: "snv", by: ["single", "exome"] }, { kind: "repeat", by: [] }]);
  });
  it("counts labs that test every gene", () => {
    const a = gene([["A", 0, "x", F_SEQ, 2, "d"], ["B", 1, "y", F_SEQ, 2, "d"]]);
    const b = gene([["C", 1, "z", F_SEQ, 2, "d"], ["D", 2, "w", F_SEQ, 2, "d"]]);
    expect(labsForAllGenes({ G1: a, G2: b }, ["G1", "G2"])).toEqual({ perGene: { G1: 2, G2: 2 }, all: 1 });
    // The full registry lab count is used per gene, even when the shard keeps only 40 labs.
    expect(labsForAllGenes({ G1: { ...a, l: 57 } }, ["G1"]).perGene.G1).toBe(57);
  });
});
