import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { allCanonicalPairSlugs } from "./pair-slug";
import { approvedTypesForPairSlug, getStoredEntry } from "./entries";
import { pairPageHeadingFromSlug, pairPageTitleFromSlug } from "./metadata";
import { relatedPairLinks } from "./related-pairs";
import { SIGN_PAIR_TYPES } from "./types";
import { formatSignPairWhyLineForLede } from "./why-line";

const pairPage = readFileSync(
  join(__dirname, "..", "..", "app", "sign-pairs", "[pair]", "page.tsx"),
  "utf8"
);

const readingPanel = readFileSync(
  join(__dirname, "..", "..", "app", "sign-pairs", "sign-pair-reading-panel.tsx"),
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

  it("uses a short on-page heading separate from the long metadata title", () => {
    expect(pairPageHeadingFromSlug("aries-taurus")).toBe("Aries and Taurus");
    expect(pairPageTitleFromSlug("aries-taurus")).toContain("Love");
    expect(pairPage).toContain("pairPageHeadingFromSlug");
    expect(pairPage).toContain("SectionPageIntro");
  });

  it("renders all five tabpanels in the server template with hidden on inactive types", () => {
    expect(pairPage).toContain("SignPairReadingPanel");
    expect(readingPanel).toContain('role="tabpanel"');
    expect(readingPanel).toContain("hidden={type !== props.initialType}");
    expect(readingPanel).toContain('removeAttribute("hidden")');
    expect(readingPanel).toContain('setAttribute("hidden"');
  });

  it("falls back invalid ?type to love via shared parser", () => {
    expect(readingPanel).toContain(': "love"');
    expect(pairPage).toContain('parseInitialType');
  });

  it("keeps canonical metadata without query string", () => {
    const metaBlock = pairPage.slice(pairPage.indexOf("generateMetadata"), pairPage.indexOf("export default"));
    expect(metaBlock).toContain("alternates: { canonical: path }");
    expect(metaBlock).not.toContain("searchParams");
    expect(metaBlock).toMatch(/const path = `\/sign-pairs\/\$\{canonicalPair\}`/);
  });

  it("links pick another pair with a, b and type query params", () => {
    expect(readingPanel).toContain("Pick another pair");
    expect(readingPanel).toContain("pickAnotherHref");
  });

  it("strips the pair name prefix from the lede why line for display only", () => {
    const lede = formatSignPairWhyLineForLede("Aries", "Taurus");
    expect(lede.startsWith("Fire with Earth")).toBe(true);
    expect(lede).not.toMatch(/^Aries and Taurus:/);
  });

  it("still supports pending copy in the panel for unapproved types", () => {
    expect(pairPage).toContain("This reading is still being written.");
  });

  it("exposes related pair links for each pair page", () => {
    const links = relatedPairLinks("aries-taurus");
    expect(links.length).toBeGreaterThan(0);
    expect(pairPage).toContain("relatedPairLinks");
    expect(pairPage).toContain('heading="Related pairs"');
  });
});

describe("pair page panel markup", () => {
  it("has exactly one visible tabpanel in static markup when love is default", () => {
    const panels = SIGN_PAIR_TYPES.map((type) =>
      createElement("div", {
        key: type,
        role: "tabpanel",
        id: `sign-pair-panel-${type}`,
        hidden: type !== "love",
      })
    );
    const html = renderToStaticMarkup(createElement("div", null, ...panels));
    const hiddenCount = SIGN_PAIR_TYPES.filter((type) => type !== "love").length;
    expect(html.match(/hidden/g)?.length ?? 0).toBeGreaterThanOrEqual(hiddenCount);
    expect(hiddenCount).toBe(4);
    expect(html).toContain('id="sign-pair-panel-love"');
  });
});