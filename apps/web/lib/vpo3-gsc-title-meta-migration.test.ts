import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const REPO_ROOT = join(__dirname, "..", "..", "..");
const MIGRATION = join(
  REPO_ROOT,
  "supabase/migrations/20261226121500_vpo3_gsc_title_meta_synastry_whole_sign.sql"
);

const SYNASTRY = {
  title: "Synastry Aspects Explained: 7 That Shape How You Connect",
  dek: "Learn what synastry aspects mean: Venus conjunct Mars, Moon square Saturn, and five more chart lines that describe chemistry, comfort, and friction.",
  priorTitle: "7 Synastry Aspects That Reveal How Relationships Feel",
  priorDek:
    "Venus conjunct Mars, Moon square Saturn, and 5 more synastry aspects that shape how a relationship feels. Here is what those lines describe."
};

const WHOLE_SIGN = {
  title: "Whole Sign Houses Explained: Why Charts Look Different",
  dek: "Same birth data, different house placements? Whole Sign vs Placidus changes where planets fall. Learn how Whole Sign houses work and why sites disagree.",
  priorTitle: "Whole Sign Houses Explained (and Why Charts Differ)",
  priorDek:
    "Why does your chart look different on different sites? Often it is the house system. Here is how Whole Sign houses work, and why the same birth can differ."
};

function titleFromSynastryBlock(sql: string): string {
  const block = sql.slice(0, sql.indexOf("where slug = 'whole-sign-houses-explained'"));
  const match = block.match(/set\s+title\s*=\s*'([^']+)'/i);
  return match?.[1] ?? "";
}

describe("20261226121500_vpo3_gsc_title_meta_synastry_whole_sign.sql", () => {
  const sql = readFileSync(MIGRATION, "utf8");

  it("sharpens synastry title and dek for GSC, under length limits, no U+2014", () => {
    expect(titleFromSynastryBlock(sql)).toBe(SYNASTRY.title);
    expect(SYNASTRY.title.length).toBeLessThanOrEqual(60);
    expect(SYNASTRY.dek.length).toBeGreaterThanOrEqual(140);
    expect(SYNASTRY.dek.length).toBeLessThanOrEqual(160);
    expect(sql).toContain("where slug = 'synastry-aspects-explained'");
    expect(sql).toContain(`and title = '${SYNASTRY.priorTitle}'`);
    expect(sql).toContain(SYNASTRY.dek);
    expect(SYNASTRY.title).not.toContain("\u2014");
    expect(SYNASTRY.dek).not.toContain("\u2014");
  });

  it("sharpens whole-sign title and dek for GSC, idempotent on prior copy", () => {
    expect(WHOLE_SIGN.title.length).toBeLessThanOrEqual(60);
    expect(WHOLE_SIGN.dek.length).toBeGreaterThanOrEqual(140);
    expect(WHOLE_SIGN.dek.length).toBeLessThanOrEqual(160);
    expect(sql).toContain(`title = '${WHOLE_SIGN.title}'`);
    expect(sql).toContain(`and title = '${WHOLE_SIGN.priorTitle}'`);
    expect(sql).toContain(WHOLE_SIGN.dek);
    expect(WHOLE_SIGN.title).not.toContain("\u2014");
    expect(WHOLE_SIGN.dek).not.toContain("\u2014");
  });
});