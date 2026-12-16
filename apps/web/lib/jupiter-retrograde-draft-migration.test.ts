import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TITLE_HERO_PLACEHOLDER_SLUGS } from "./blog-index";

const REPO_ROOT = join(__dirname, "..", "..", "..");
const BLOG_SRC = readFileSync(join(__dirname, "blog.ts"), "utf8");
const SQL = readFileSync(
  join(REPO_ROOT, "supabase/migrations/20261214155025_jupiter_retrograde_draft.sql"),
  "utf8"
);

const SLUG = "jupiter-retrograde-leo-2026-relationships";

describe("jupiter retrograde draft migration", () => {
  it("inserts one draft row without inventing published_at", () => {
    expect(SQL).toContain(`'${SLUG}'`);
    expect(SQL).toContain("'draft'");
    expect(SQL).toMatch(/published_at,\s*\n\s*is_timely/);
    expect(SQL).toContain("null,\n  true,\n  date '2027-04-14'");
    expect(SQL).not.toMatch(/published_at\s*=\s*timestamptz/i);
    expect(SQL).not.toMatch(/published_at\s*=\s*'[\d-]/i);
    expect(SQL).toContain("where public.posts.status <> 'published'");
    expect(SQL).not.toContain("\u2014");
  });

  it("keeps all three related slugs that already exist in the corpus", () => {
    expect(SQL).toContain("uranus-retrograde-gemini-2026-relationships");
    expect(SQL).toContain("mercury-retrograde-relationships-2026");
    expect(SQL).toContain("venus-retrograde-2026-relationships");
  });

  it("lists the slug for title-hero placeholder cards until art lands", () => {
    expect(TITLE_HERO_PLACEHOLDER_SLUGS).toContain(SLUG);
  });
});

describe("draft posts stay off public surfaces", () => {
  it("public loaders query published rows only", () => {
    expect(BLOG_SRC).toContain('.eq("status", "published")');
    expect(BLOG_SRC).toContain("getPublishedPost(slug: string)");
    expect(BLOG_SRC).not.toMatch(/getPublishedPost[\s\S]*status.*draft/i);
  });

  const sitemap = readFileSync(join(REPO_ROOT, "apps/web/app/sitemap.ts"), "utf8");
  const slugPage = readFileSync(join(REPO_ROOT, "apps/web/app/[slug]/page.tsx"), "utf8");

  it("sitemap and post routes use published lists only", () => {
    expect(sitemap).toContain("getPublishedPosts()");
    expect(slugPage).toContain("getPublishedPost(slug)");
    expect(slugPage).toContain("if (!post) notFound()");
    expect(slugPage).toContain("generateStaticParams");
  });
});