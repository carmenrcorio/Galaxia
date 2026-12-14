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
  it("returns approved copy for shipped cells only", () => {
    expect(getApprovedEntry("Virgo", "Capricorn", "love")?.looksLike).toContain("Quiet, steady");
    expect(getApprovedEntry("Aries", "Taurus", "love")?.looksLike).toContain("different speeds");
    expect(getApprovedEntry("Aries", "Taurus", "family")).toBeNull();
    expect(getStoredEntry("aries-taurus", "family")).toBeNull();
  });

  it("never returns unapproved rows even when the key exists", () => {
    const row = SIGN_PAIR_ENTRIES["aries-taurus:family"];
    expect(row?.approved).toBe(false);
    expect(getStoredEntry("aries-taurus", "family")).toBeNull();
  });

  it("lists all five types for virgo-capricorn and love and friendship for aries-taurus", () => {
    expect(approvedTypesForPairSlug("virgo-capricorn")).toEqual([
      "love",
      "friendship",
      "family",
      "work",
      "friction",
    ]);
    expect(approvedTypesForPairSlug("aries-taurus")).toEqual(["love", "friendship"]);
  });
});

describe("entries grid after batch 01 apply", () => {
  it("has exactly 390 keys with 159 approved and 231 unapproved empty shells", () => {
    const keys = Object.keys(SIGN_PAIR_ENTRIES);
    expect(keys).toHaveLength(390);
    const approved = keys.filter((k) => SIGN_PAIR_ENTRIES[k]!.approved);
    const unapproved = keys.filter((k) => !SIGN_PAIR_ENTRIES[k]!.approved);
    expect(approved).toHaveLength(159);
    expect(unapproved).toHaveLength(231);
    for (const key of unapproved) {
      const row = SIGN_PAIR_ENTRIES[key]!;
      expect(row.looksLike).toBe("");
      expect(row.flows).toBe("");
      expect(row.catches).toBe("");
      expect(row.tryTonight).toBe("");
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
    expect(signPairSitemapPaths()).not.toContain("/sign-pairs");
  });
});