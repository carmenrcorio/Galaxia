import { describe, expect, it } from "vitest";
import { allCanonicalPairSlugs } from "./pair-slug";
import { relatedPairLinks } from "./related-pairs";

const CANONICAL = new Set(allCanonicalPairSlugs());

describe("relatedPairLinks", () => {
  it("excludes the current pair and links only to existing pair pages", () => {
    const links = relatedPairLinks("aries-taurus");
    expect(links.length).toBeGreaterThan(0);
    expect(links.length).toBeLessThanOrEqual(6);
    expect(links.some((l) => l.href === "/sign-pairs/aries-taurus")).toBe(false);
    for (const link of links) {
      const slug = link.href.replace("/sign-pairs/", "");
      expect(CANONICAL.has(slug)).toBe(true);
      expect(link.label).toMatch(/ and /);
    }
  });

  it("returns same-sign and neighbor pairs for aries-taurus", () => {
    const hrefs = relatedPairLinks("aries-taurus").map((l) => l.href);
    expect(hrefs).toEqual([
      "/sign-pairs/aries-aries",
      "/sign-pairs/aries-pisces",
      "/sign-pairs/taurus-taurus",
      "/sign-pairs/taurus-gemini",
    ]);
  });

  it("deduplicates when neighbors overlap", () => {
    const hrefs = relatedPairLinks("aries-taurus").map((l) => l.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});