import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const REPO_ROOT = join(__dirname, "..", "..", "..");
const SQL = readFileSync(
  join(REPO_ROOT, "supabase/migrations/20261222150000_blog_publish_batch_1_grief_parent_child.sql"),
  "utf8"
);
const SITEMAP = readFileSync(join(REPO_ROOT, "apps/web/app/sitemap.ts"), "utf8");
const BLOG_SRC = readFileSync(join(__dirname, "blog.ts"), "utf8");

const PUBLISHED = [
  {
    slug: "fourth-house-synastry-overlays",
    publishedAt: "2026-12-18 12:00:00+00",
    related: ["moon-square-saturn-parent-child"],
    bodyLink: "/moon-square-saturn-parent-child"
  },
  {
    slug: "eighth-house-synastry-overlays",
    publishedAt: "2026-12-21 12:00:00+00",
    related: ["reading-chart-of-someone-who-died"],
    bodyLink: "/reading-chart-of-someone-who-died"
  }
] as const;

describe("20261222150000_blog_publish_batch_1_grief_parent_child.sql", () => {
  it("promotes only the two batch slugs from draft and staggers published_at", () => {
    expect(SQL).not.toContain("\u2014");
    for (const post of PUBLISHED) {
      expect(SQL).toContain(`slug = '${post.slug}'`);
      expect(SQL).toContain(`timestamptz '${post.publishedAt}'`);
      expect(SQL).toMatch(new RegExp(`slug = '${post.slug}'[\\s\\S]*status = 'draft'`));
    }
    expect(SQL.match(/status = 'published'/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it("wires related_slugs and one-time internal links for the theme cluster", () => {
    for (const post of PUBLISHED) {
      for (const rel of post.related) {
        expect(SQL).toContain(`'${rel}'`);
      }
      expect(SQL).toContain(post.bodyLink);
      expect(SQL).toContain(`body not like '%${post.bodyLink}%'`);
    }
    expect(SQL).toContain("slug = 'reading-chart-of-someone-who-died'");
    expect(SQL).toContain("slug = 'moon-square-saturn-parent-child'");
    expect(SQL).toContain("/eighth-house-synastry-overlays");
    expect(SQL).toContain("/fourth-house-synastry-overlays");
  });

  it("relies on published loaders for sitemap and metadata (no static slug list edit)", () => {
    expect(SITEMAP).toContain("getPublishedPosts()");
    expect(BLOG_SRC).toContain('.eq("status", "published")');
  });
});