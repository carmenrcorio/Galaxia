import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LEARN_HUB_LINKS } from "../learn-copy";
import {
  FEATURE_TEASER_LINKS,
  MARKETING_NAV_TRY_IT_MENU,
  marketingNavLeafHrefs,
  RELATED_LINKS,
  SITE_FOOTER_LINKS,
} from "../nav-links";

const REPO = join(__dirname, "..", "..", "..", "..");

function read(path: string): string {
  return readFileSync(join(REPO, path), "utf8");
}

describe("sign-pairs routes and sitemap wiring", () => {
  it("lists the /sign-pairs hub and individual pair paths on the sitemap", () => {
    const sitemap = read("apps/web/app/sitemap.ts");
    expect(sitemap).toContain("signPairSitemapPaths");
    expect(sitemap).toMatch(/["']\/sign-pairs["']/);
  });

  it("generates static params from approved pairs only", () => {
    const pairPage = read("apps/web/app/sign-pairs/[pair]/page.tsx");
    expect(pairPage).toContain("generateStaticParams");
    expect(pairPage).toContain("pairsWithApprovedContent");
    expect(pairPage).toContain("permanentRedirect");
    expect(pairPage).toContain("buildSignPairArticleJsonLd");
  });

  it("uses Article JSON-LD on pair pages", () => {
    const jsonLd = read("apps/web/lib/sign-pairs/article-json-ld.ts");
    expect(jsonLd).toContain('"@type": "Article"');
  });

  it("lists sign-pairs only inside the Try it menu, not as a top-level header link", () => {
    expect(marketingNavLeafHrefs()).toContain("/sign-pairs");
    expect(MARKETING_NAV_TRY_IT_MENU.items.map((link) => link.href)).toContain("/sign-pairs");
    const nav = read("apps/web/components/marketing/marketing-nav.tsx");
    expect(nav).not.toMatch(/href=\{?["']\/sign-pairs["']\}?[^\n]*Try it/);
  });

  it("links sign-pairs from footer, learn hub, homepage teasers, and chart compare related links", () => {
    expect(SITE_FOOTER_LINKS.some((l) => l.href === "/sign-pairs")).toBe(true);
    expect(LEARN_HUB_LINKS.some((l) => l.href === "/sign-pairs")).toBe(true);
    expect(FEATURE_TEASER_LINKS.some((l) => l.href === "/sign-pairs")).toBe(true);
    expect(RELATED_LINKS.chartCompare.some((l) => l.href === "/sign-pairs")).toBe(true);
  });

  it("hub page is indexable and links every pair page", () => {
    const hub = read("apps/web/app/sign-pairs/page.tsx");
    expect(hub).not.toMatch(/index:\s*false/);
    expect(hub).toContain("signPairHubIndexLinks");
    expect(hub).toContain("WebPageJsonLd");
  });

  it("has explorer and pair route files", () => {
    expect(existsSync(join(REPO, "apps/web/app/sign-pairs/page.tsx"))).toBe(true);
    expect(existsSync(join(REPO, "apps/web/app/sign-pairs/[pair]/page.tsx"))).toBe(true);
    expect(existsSync(join(REPO, "apps/web/app/sign-pairs/sign-pair-reading-panel.tsx"))).toBe(true);
  });
});