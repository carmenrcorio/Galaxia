import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildSignPairsEntriesFile,
  isSignPairsBatchFile,
  parseSignPairsBatch,
} from "../../../../scripts/readings-apply-sign-pairs-lib.mjs";

const REPO = join(__dirname, "..", "..", "..", "..");
const BATCH = join(REPO, "docs/readings-review/sign-pairs-batch-01.md");

describe("sign-pairs readings:apply parsing", () => {
  const raw = readFileSync(BATCH, "utf8");

  it("detects sign-pairs batches by filename and SP- headings", () => {
    expect(isSignPairsBatchFile(raw, "docs/readings-review/sign-pairs-batch-01.md")).toBe(true);
    expect(isSignPairsBatchFile("### CH-001 · `chiron-sun:conjunction`", "batch-01.md")).toBe(false);
  });

  it("parses five approved Virgo and Capricorn rows from batch 01", () => {
    const rows = parseSignPairsBatch(raw);
    expect(rows).toHaveLength(5);
    expect(rows.filter((r) => r.approve.toLowerCase() === "yes")).toHaveLength(5);
    expect(rows[0]!.cell).toBe("virgo-capricorn:love");
  });

  it("emits entries.ts with approved true only for applied rows", () => {
    const row = parseSignPairsBatch(raw)[0]!;
    const file = buildSignPairsEntriesFile(
      new Map([
        [
          row.cell,
          {
            approved: true,
            looksLike: row.looksLike,
            flows: row.flows,
            catches: row.catches,
            tryTonight: row.tryTonight,
          },
        ],
      ])
    );
    expect(file).toContain('"virgo-capricorn:love"');
    expect(file).toContain("approved: true");
    expect(file).toContain("SignPairEntryRecord");
  });
});