import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const REPO_ROOT = join(__dirname, "..", "..", "..");
const SQL = readFileSync(
  join(REPO_ROOT, "supabase/migrations/20261226153000_blog_publish_batch_2_mercury_mars.sql"),
  "utf8"
);
const SITEMAP = readFileSync(join(REPO_ROOT, "apps/web/app/sitemap.ts"), "utf8");
const BLOG_SRC = readFileSync(join(__dirname, "blog.ts"), "utf8");

const PUBLISHED = [
  {
    slug: "mercury-synastry",
    publishedAt: "2026-12-30 12:00:00+00",
    related: ["mars-synastry-conflict", "fourth-house-synastry-overlays"],
    bodyLinks: ["/chart/compare", "/mars-synastry-conflict"]
  },
  {
    slug: "mars-synastry-conflict",
    publishedAt: "2027-01-01 12:00:00+00",
    related: ["mercury-synastry", "eighth-house-synastry-overlays"],
    bodyLinks: ["/chart/compare"]
  }
] as const;

describe("20261226153000_blog_publish_batch_2_mercury_mars.sql", () => {
  it("promotes only the two batch slugs from draft and staggers published_at", () => {
    expect(SQL).not.toContain("\u2014");
    for (const post of PUBLISHED) {
      expect(SQL).toContain(`slug = '${post.slug}'`);
      expect(SQL).toContain(`timestamptz '${post.publishedAt}'`);
      expect(SQL).toMatch(new RegExp(`slug = '${post.slug}'[\\s\\S]*status = 'draft'`));
    }
    expect(SQL.match(/status = 'published'/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it("wires related_slugs and one-time internal links for the communication cluster", () => {
    for (const post of PUBLISHED) {
      for (const rel of post.related) {
        expect(SQL).toContain(`'${rel}'`);
      }
      for (const link of post.bodyLinks) {
        expect(SQL).toContain(link);
        expect(SQL).toContain(`body not like '%${link}%'`);
      }
    }
    expect(SQL).toContain("slug = 'synastry-aspects-explained'");
    expect(SQL).toContain("/mercury-synastry");
    expect(SQL).toContain("/mars-synastry-conflict");
  });

  it("relies on published loaders for sitemap and metadata (no static slug list edit)", () => {
    expect(SITEMAP).toContain("getPublishedPosts()");
    expect(BLOG_SRC).toContain('.eq("status", "published")');
  });
});