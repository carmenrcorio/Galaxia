import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { HOMEPAGE_FAQ_ITEMS } from "./faq-copy";
import { HOMEPAGE_META_DESCRIPTION } from "./homepage-seo";

const REPO_ROOT = join(__dirname, "..", "..", "..");

function readRoute(path: string): string {
  return readFileSync(join(REPO_ROOT, path), "utf8");
}

/**
 * Every indexable marketing route from app/sitemap.ts (static list only) and
 * its source file. Blog posts and sign-pair pages use generateMetadata /
 * shared helpers — covered by separate tests in this file.
 */
const INDEXABLE_STATIC_PAGES: Array<{
  route: string;
  file: string;
  /** Route file must include WebPageJsonLd, JsonLd WebPage, or pair/article schema */
  expectsStructuredData?: boolean;
  structuredDataFile?: string;
  structuredDataExtra?: string;
}> = [
  { route: "/", file: "apps/web/app/page.tsx", expectsStructuredData: true },
  { route: "/why-galaxia", file: "apps/web/app/why-galaxia/page.tsx", expectsStructuredData: true },
  { route: "/generations", file: "apps/web/app/generations/page.tsx", expectsStructuredData: true },
  { route: "/meet-vela", file: "apps/web/app/meet-vela/page.tsx", expectsStructuredData: true },
  { route: "/for-work", file: "apps/web/app/for-work/page.tsx", expectsStructuredData: true },
  { route: "/press", file: "apps/web/app/press/page.tsx", expectsStructuredData: true },
  { route: "/security", file: "apps/web/app/security/page.tsx", expectsStructuredData: true },
  {
    route: "/pricing",
    file: "apps/web/app/pricing/page.tsx",
    expectsStructuredData: true,
    structuredDataExtra: "PRICING_JSON_LD",
  },
  { route: "/blog", file: "apps/web/app/blog/page.tsx", expectsStructuredData: true },
  { route: "/glossary", file: "apps/web/app/glossary/page.tsx", expectsStructuredData: true },
  { route: "/learn", file: "apps/web/app/learn/page.tsx", expectsStructuredData: true },
  { route: "/methodology", file: "apps/web/app/methodology/page.tsx", expectsStructuredData: true },
  { route: "/method", file: "apps/web/app/method/page.tsx", expectsStructuredData: true },
  { route: "/privacy", file: "apps/web/app/privacy/page.tsx", expectsStructuredData: true },
  { route: "/terms", file: "apps/web/app/terms/page.tsx", expectsStructuredData: true },
  { route: "/download", file: "apps/web/app/download/page.tsx", expectsStructuredData: true },
  {
    route: "/chart",
    file: "apps/web/app/chart/layout.tsx",
    expectsStructuredData: true,
    structuredDataFile: "apps/web/app/chart/page.tsx",
  },
  { route: "/chart/compare", file: "apps/web/app/chart/compare/layout.tsx", expectsStructuredData: true },
  { route: "/sign-pairs", file: "apps/web/app/sign-pairs/page.tsx", expectsStructuredData: true },
];

const META_DESCRIPTION_MAX = 320;

function extractDescription(src: string): string | null {
  const constMatch = src.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/);
  if (constMatch) return constMatch[1]!;
  const importDesc = src.match(/description:\s*DESCRIPTION/);
  if (importDesc) {
    const chartSeo = readRoute("apps/web/app/chart/chart-seo.ts");
    const m = chartSeo.match(/export const DESCRIPTION =\s*\n\s*"([^"]+)"/);
    if (m) return m[1]!;
  }
  const method = src.match(/description:\s*METHOD_DESCRIPTION/);
  if (method) {
    const copy = readRoute("apps/web/lib/method-copy.ts");
    const m = copy.match(/export const METHOD_DESCRIPTION =\s*\n\s*"([^"]+)"/);
    if (m) return m[1]!;
  }
  const learn = src.match(/description:\s*LEARN_DESCRIPTION/);
  if (learn) {
    const copy = readRoute("apps/web/lib/learn-copy.ts");
    const m = copy.match(/export const LEARN_DESCRIPTION =\s*\n\s*"([^"]+)"/);
    if (m) return m[1]!;
  }
  const methodology = src.match(/description:\s*METHODOLOGY_DESCRIPTION/);
  if (methodology) {
    const copy = readRoute("apps/web/lib/methodology-copy.ts");
    const m = copy.match(/export const METHODOLOGY_DESCRIPTION =\s*\n\s*"([^"]+)"/);
    if (m) return m[1]!;
  }
  const metadataBlock = src.match(/export const metadata:\s*Metadata\s*=\s*\{[\s\S]*?description:\s*"([^"]+)"/);
  return metadataBlock?.[1] ?? null;
}

describe("retired /how-it-works URL", () => {
  it("301s to /why-galaxia in next.config.mjs", () => {
    const config = readRoute("apps/web/next.config.mjs");
    expect(config).toMatch(/source:\s*["']\/how-it-works["']/);
    expect(config).toMatch(/destination:\s*["']\/why-galaxia["']/);
    expect(config).toMatch(/permanent:\s*true/);
  });
});

describe("homepage FAQ structured data", () => {
  it("exports five FAQ items for JSON-LD and the visible accordion", () => {
    expect(HOMEPAGE_FAQ_ITEMS).toHaveLength(5);
    expect(readRoute("apps/web/app/page.tsx")).toContain("HOMEPAGE_FAQ_JSON_LD");
    expect(readRoute("apps/web/lib/homepage-faq-json-ld.ts")).toContain('"@type": "FAQPage"');
    expect(readRoute("apps/web/components/marketing/faq-section.tsx")).toContain("HOMEPAGE_FAQ_ITEMS");
  });
});

describe("sitemap priority and changeFrequency", () => {
  it("applies sitemapEntryForRoute when building entries", () => {
    const sitemap = readRoute("apps/web/app/sitemap.ts");
    expect(sitemap).toContain("sitemapEntryForRoute");
    expect(sitemap).toContain("changeFrequency");
    expect(sitemap).toContain("priority");
  });
});

describe("indexable static pages — metadata and structured data", () => {
  for (const { route, file, expectsStructuredData, structuredDataFile, structuredDataExtra } of INDEXABLE_STATIC_PAGES) {
    it(`${route} (${file}) declares title, description, and canonical`, () => {
      expect(existsSync(join(REPO_ROOT, file))).toBe(true);
      const src = readRoute(file);
      expect(src).toMatch(/export const metadata:\s*Metadata/);
      expect(src).toMatch(/alternates:\s*\{[^}]*canonical:/);
      if (route === "/") {
        expect(src).toContain("HOMEPAGE_META_DESCRIPTION");
        expect(HOMEPAGE_META_DESCRIPTION.length).toBeGreaterThan(40);
        expect(HOMEPAGE_META_DESCRIPTION.length).toBeLessThanOrEqual(160);
      } else {
        const desc = extractDescription(src);
        expect(desc, `missing description in ${file}`).toBeTruthy();
        expect(desc!.length).toBeLessThanOrEqual(META_DESCRIPTION_MAX);
      }
    });

    if (expectsStructuredData) {
      it(`${route} ships JSON-LD in server-rendered output`, () => {
        const src = readRoute(structuredDataFile ?? file);
        const hasWebPage =
          src.includes("WebPageJsonLd") ||
          src.includes('"@type": "WebPage"') ||
          src.includes("SOFTWARE_APPLICATION_JSON_LD") ||
          src.includes("HOMEPAGE_FAQ_JSON_LD");
        expect(hasWebPage).toBe(true);
        if (structuredDataExtra) {
          expect(src).toContain(structuredDataExtra);
        }
      });
    }
  }
});

describe("auth pages excluded from organic index", () => {
  it("login and signup set robots noindex,nofollow and stay out of sitemap.ts", () => {
    expect(readRoute("apps/web/app/login/page.tsx")).toMatch(/robots:\s*\{\s*index:\s*false/);
    expect(readRoute("apps/web/app/signup/page.tsx")).toMatch(/robots:\s*\{\s*index:\s*false/);
    const sitemap = readRoute("apps/web/app/sitemap.ts");
    expect(sitemap).not.toMatch(/["']\/login["']/);
    expect(sitemap).not.toMatch(/["']\/signup["']/);
  });
});

describe("sign-pair and blog post templates", () => {
  it("sign-pairs hub is indexable and not noindex", () => {
    const hub = readRoute("apps/web/app/sign-pairs/page.tsx");
    expect(hub).not.toMatch(/robots:\s*\{[^}]*index:\s*false/);
    const sitemap = readRoute("apps/web/app/sitemap.ts");
    expect(sitemap).toMatch(/["']\/sign-pairs["']/);
  });

  it("pair pages emit canonical, description, and Article JSON-LD", () => {
    const pair = readRoute("apps/web/app/sign-pairs/[pair]/page.tsx");
    expect(pair).toContain("alternates: { canonical: path }");
    expect(pair).toContain("pairPageDescriptionFromSlug");
    expect(pair).toContain("buildSignPairArticleJsonLd");
  });

  it("blog posts use buildPostMetadata for canonical and description", () => {
    expect(readRoute("apps/web/app/[slug]/page.tsx")).toContain("buildPostMetadata(post)");
    expect(readRoute("apps/web/lib/blog-metadata.ts")).toMatch(/description:/);
    expect(readRoute("apps/web/lib/blog-metadata.ts")).toMatch(/canonical:/);
  });
});