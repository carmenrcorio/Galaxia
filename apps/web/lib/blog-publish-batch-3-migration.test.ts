import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const REPO_ROOT = join(__dirname, "..", "..", "..");
const SQL = readFileSync(
  join(REPO_ROOT, "supabase/migrations/20261227121000_blog_publish_batch_3_chiron_compatibility.sql"),
  "utf8"
);
const SITEMAP = readFileSync(join(REPO_ROOT, "apps/web/app/sitemap.ts"), "utf8");
const BLOG_SRC = readFileSync(join(__dirname, "blog.ts"), "utf8");

const PUBLISHED = [
  {
    slug: "chiron-synastry",
    publishedAt: "2027-01-06 12:00:00+00",
    related: ["fourth-house-synastry-overlays", "reading-chart-of-someone-who-died"],
    bodyLinks: [
      "/chart/compare",
      "/fourth-house-synastry-overlays",
      "/reading-chart-of-someone-who-died"
    ]
  },
  {
    slug: "compatibility-score-math-95-percent-match",
    publishedAt: "2027-01-08 12:00:00+00",
    related: ["compatibility-scores-wrong-question", "synastry-chart-meaning"],
    bodyLinks: ["/chart/compare"]
  }
] as const;

describe("20261227121000_blog_publish_batch_3_chiron_compatibility.sql", () => {
  it("promotes only the two batch slugs from draft and staggers published_at", () => {
    expect(SQL).not.toContain("\u2014");
    for (const post of PUBLISHED) {
      expect(SQL).toContain(`slug = '${post.slug}'`);
      expect(SQL).toContain(`timestamptz '${post.publishedAt}'`);
      expect(SQL).toMatch(new RegExp(`slug = '${post.slug}'[\\s\\S]*status = 'draft'`));
    }
    expect(SQL.match(/status = 'published'/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it("wires related_slugs and one-time internal links for the grief cluster and debunk pair", () => {
    for (const post of PUBLISHED) {
      for (const rel of post.related) {
        expect(SQL).toContain(`'${rel}'`);
      }
      for (const link of post.bodyLinks) {
        expect(SQL).toContain(link);
        expect(SQL).toContain(`body not like '%${link}%'`);
      }
    }
    expect(SQL).toContain("'compatibility-scores-wrong-question'");
  });

  it("relies on published loaders for sitemap and metadata (no static slug list edit)", () => {
    expect(SITEMAP).toContain("getPublishedPosts()");
    expect(BLOG_SRC).toContain('.eq("status", "published")');
  });
});