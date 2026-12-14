import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseSignPairsBatch } from "../../../../scripts/readings-apply-sign-pairs-lib.mjs";

const BATCH = join(__dirname, "..", "..", "..", "..", "docs/readings-review/sign-pairs-batch-02.md");

describe("sign-pairs batch 02 review file", () => {
  const raw = readFileSync(BATCH, "utf8");

  it("parses 231 approved rows", () => {
    const rows = parseSignPairsBatch(raw);
    expect(rows).toHaveLength(231);
    expect(rows.filter((r) => r.approve.toLowerCase() === "yes")).toHaveLength(231);
    expect(rows[0]!.cell).toBe("aries-aries:family");
  });
});