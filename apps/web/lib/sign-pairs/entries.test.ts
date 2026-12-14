import { describe, expect, it } from "vitest";
import { SIGN_PAIR_ENTRIES } from "../../content/sign-pairs/entries";
import { allCanonicalPairSlugs } from "./pair-slug";
import {
  approvedTypesForPairSlug,
  getApprovedEntry,
  getStoredEntry,
  pairsWithApprovedContent,
} from "./entries";
import { signPairSitemapPaths } from "./sitemap-paths";
import { SIGN_PAIR_TYPES } from "./types";

describe("approved gating", () => {
  it("returns full readings for representative pairs and types", () => {
    expect(getApprovedEntry("Virgo", "Capricorn", "love")?.looksLike).toContain("Quiet, steady");
    expect(getApprovedEntry("Aries", "Taurus", "love")?.looksLike).toContain("different speeds");
    expect(getApprovedEntry("Aries", "Taurus", "family")?.looksLike).toContain("familiar");
    expect(getStoredEntry("aries-taurus", "friction")).not.toBeNull();
  });

  it("lists all five types for every pair with content", () => {
    for (const slug of allCanonicalPairSlugs()) {
      expect(approvedTypesForPairSlug(slug)).toEqual([...SIGN_PAIR_TYPES]);
    }
  });
});

describe("entries grid after batch 01 and batch 02", () => {
  it("has exactly 390 keys, all approved with non-empty copy", () => {
    const keys = Object.keys(SIGN_PAIR_ENTRIES);
    expect(keys).toHaveLength(390);
    expect(keys.filter((k) => SIGN_PAIR_ENTRIES[k]!.approved)).toHaveLength(390);
    for (const key of keys) {
      const row = SIGN_PAIR_ENTRIES[key]!;
      expect(row.approved).toBe(true);
      expect(row.looksLike.length).toBeGreaterThan(0);
      expect(row.flows.length).toBeGreaterThan(0);
      expect(row.catches.length).toBeGreaterThan(0);
      expect(row.tryTonight.length).toBeGreaterThan(0);
    }
    expect(keys.every((k) => SIGN_PAIR_TYPES.some((t) => k.endsWith(`:${t}`)))).toBe(true);
  });
});

describe("sitemap and static params helpers", () => {
  it("includes all 78 pairs with at least one approved entry", () => {
    expect(pairsWithApprovedContent()).toHaveLength(78);
    expect(signPairSitemapPaths()).toHaveLength(78);
    expect(signPairSitemapPaths()).not.toContain("/sign-pairs");
    expect(pairsWithApprovedContent().sort()).toEqual(allCanonicalPairSlugs().sort());
    expect(signPairSitemapPaths()).toContain("/sign-pairs/aries-taurus");
  });
});