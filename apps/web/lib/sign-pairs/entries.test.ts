import { describe, expect, it } from "vitest";
import {
  approvedTypesForPairSlug,
  getApprovedEntry,
  getStoredEntry,
  pairsWithApprovedContent,
} from "./entries";
import { signPairSitemapPaths } from "./sitemap-paths";

describe("approved gating", () => {
  it("returns Virgo and Capricorn readings only when approved", () => {
    expect(getApprovedEntry("Virgo", "Capricorn", "love")?.looksLike).toContain("Quiet, steady");
    expect(getApprovedEntry("Aries", "Leo", "love")).toBeNull();
  });

  it("never returns a row with approved false", () => {
    expect(getStoredEntry("aries-leo", "love")).toBeNull();
  });

  it("lists five approved types for virgo-capricorn", () => {
    expect(approvedTypesForPairSlug("virgo-capricorn")).toEqual([
      "love",
      "friendship",
      "family",
      "work",
      "friction",
    ]);
  });
});

describe("sitemap and static params helpers", () => {
  it("includes only pairs with at least one approved entry", () => {
    expect(pairsWithApprovedContent()).toEqual(["virgo-capricorn"]);
    expect(signPairSitemapPaths()).toEqual(["/sign-pairs/virgo-capricorn"]);
  });
});