import { describe, expect, it } from "vitest";
import { allCanonicalPairSlugs } from "./pair-slug";
import { signPairHubIndexLinks } from "./hub-pair-links";

describe("signPairHubIndexLinks", () => {
  it("links to all 78 approved canonical pair pages", () => {
    const links = signPairHubIndexLinks();
    expect(links).toHaveLength(78);
    const hrefs = links.map((l) => l.href).sort();
    const expected = allCanonicalPairSlugs().map((slug) => `/sign-pairs/${slug}`).sort();
    expect(hrefs).toEqual(expected);
    for (const link of links) {
      expect(link.label.length).toBeGreaterThan(0);
      expect(link.href).toMatch(/^\/sign-pairs\/[a-z]+-[a-z]+$/);
    }
  });
});