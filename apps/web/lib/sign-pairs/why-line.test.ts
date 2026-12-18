import { ZODIAC_SIGNS } from "@galaxia/core";
import { describe, expect, it } from "vitest";
import { allCanonicalPairSlugs, canonicalPairSlug, parsePairSlug } from "./pair-slug";
import { buildSignPairWhyLine, formatSignPairWhyLineForLede, signDistance } from "./why-line";

describe("signDistance across 78 pairs", () => {
  it("covers conjunction, sextile, square, trine, quincunx, opposition, and adjacent (1 apart)", () => {
    const distances = new Set<number>();
    for (const slug of allCanonicalPairSlugs()) {
      const parsed = parsePairSlug(slug);
      expect(parsed).not.toBeNull();
      const { apart } = signDistance(parsed!.signA, parsed!.signB);
      distances.add(apart);
    }
    expect([...distances].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});

describe("canonicalPairSlug", () => {
  it("orders signs in zodiac order regardless of input order", () => {
    expect(canonicalPairSlug("Capricorn", "Virgo")).toBe("virgo-capricorn");
    expect(canonicalPairSlug("Virgo", "Capricorn")).toBe("virgo-capricorn");
  });

  it("builds 78 unique pair slugs", () => {
    expect(allCanonicalPairSlugs()).toHaveLength(78);
    expect(new Set(allCanonicalPairSlugs()).size).toBe(78);
  });
});

describe("buildSignPairWhyLine", () => {
  it("matches the Virgo and Capricorn example (factual only)", () => {
    const line = buildSignPairWhyLine("Capricorn", "Virgo");
    expect(line).toBe(
      "Capricorn and Virgo: both Earth, Cardinal with Mutable, 4 signs apart (a trine)."
    );
  });

  it("uses same-sign and 1-apart wording without invented interpretation", () => {
    expect(buildSignPairWhyLine("Leo", "Leo")).toContain("same sign (a conjunction)");
    expect(buildSignPairWhyLine("Aries", "Taurus")).toBe(
      "Aries and Taurus: Fire with Earth, Cardinal with Fixed, 1 sign apart."
    );
  });

  it("handles every sign in a stable loop", () => {
    for (const sign of ZODIAC_SIGNS) {
      const line = buildSignPairWhyLine(sign, sign);
      expect(line.length).toBeGreaterThan(10);
    }
  });

  it("strips the pair prefix for lede display only", () => {
    expect(formatSignPairWhyLineForLede("Aries", "Taurus")).toBe(
      "Fire with Earth, Cardinal with Fixed, 1 sign apart."
    );
  });

  it("capitalizes the first character of every pair lede", () => {
    for (const slug of allCanonicalPairSlugs()) {
      const parsed = parsePairSlug(slug);
      expect(parsed).not.toBeNull();
      const lede = formatSignPairWhyLineForLede(parsed!.signA, parsed!.signB);
      expect(lede.charAt(0)).toMatch(/[A-Z]/);
    }
  });
});