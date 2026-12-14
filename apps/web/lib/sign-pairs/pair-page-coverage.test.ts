import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { allCanonicalPairSlugs } from "./pair-slug";
import { approvedTypesForPairSlug, getStoredEntry } from "./entries";
import { SIGN_PAIR_TYPES } from "./types";

const pairPage = readFileSync(
  join(__dirname, "..", "..", "app", "sign-pairs", "[pair]", "page.tsx"),
  "utf8"
);

describe("pair page live behavior", () => {
  it("has approved copy for all five types on every pair (no pending state)", () => {
    for (const slug of allCanonicalPairSlugs()) {
      expect(approvedTypesForPairSlug(slug)).toEqual([...SIGN_PAIR_TYPES]);
      for (const type of SIGN_PAIR_TYPES) {
        expect(getStoredEntry(slug, type)?.looksLike.length).toBeGreaterThan(0);
      }
    }
    expect(getStoredEntry("aries-taurus", "family")?.looksLike).toContain("familiar");
  });

  it("pair page template still supports pending copy when a type is unapproved", () => {
    expect(pairPage).toContain("SIGN_PAIR_TYPES.map");
    expect(pairPage).toContain("This reading is still being written.");
  });
});