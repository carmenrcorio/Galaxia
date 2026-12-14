import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const REPO = join(__dirname, "..", "..", "..", "..");

function read(path: string): string {
  return readFileSync(join(REPO, path), "utf8");
}

describe("sign-pairs routes and sitemap wiring", () => {
  it("does not list /sign-pairs on the sitemap", () => {
    const sitemap = read("apps/web/app/sitemap.ts");
    expect(sitemap).toContain("signPairSitemapPaths");
    expect(sitemap).not.toMatch(/["']\/sign-pairs["']/);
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

  it("does not add sign-pairs to primary nav", () => {
    const nav = read("apps/web/lib/nav-links.ts");
    expect(nav).not.toContain("/sign-pairs");
  });

  it("has explorer and pair route files", () => {
    expect(existsSync(join(REPO, "apps/web/app/sign-pairs/page.tsx"))).toBe(true);
    expect(existsSync(join(REPO, "apps/web/app/sign-pairs/[pair]/page.tsx"))).toBe(true);
  });
});