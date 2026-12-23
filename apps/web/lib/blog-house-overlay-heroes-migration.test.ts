import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const URL_SQL = readFileSync(
  join(__dirname, "../../../supabase/migrations/20261223140630_blog_house_overlay_post_heroes.sql"),
  "utf8"
);

const ALT_SQL = readFileSync(
  join(__dirname, "../../../supabase/migrations/20261223150300_blog_house_overlay_title_hero_alts.sql"),
  "utf8"
);

const PUBLIC = join(__dirname, "../public/blog");

const TITLE_HERO_ALT =
  "Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.";

const SLUGS = ["fourth-house-synastry-overlays", "eighth-house-synastry-overlays"] as const;

function pngSize(path: string): { width: number; height: number } {
  const buf = readFileSync(path);
  expect(buf.toString("ascii", 1, 4)).toBe("PNG");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

describe("blog house-overlay post heroes", () => {
  it("sets local hero urls and ships title-on-navy PNGs (1600×840)", () => {
    expect(URL_SQL).not.toContain("\u2014");
    expect(URL_SQL).not.toMatch(/published_at\s*=/);
    expect(URL_SQL).not.toMatch(/updated_at\s*=/);
    expect(URL_SQL.match(/update public\.posts/g)).toHaveLength(2);
    for (const slug of SLUGS) {
      const url = `/blog/${slug}/hero.png`;
      expect(URL_SQL).toContain(`hero_image_url = '${url}'`);
      expect(existsSync(join(PUBLIC, slug, "hero.png"))).toBe(true);
      expect(pngSize(join(PUBLIC, slug, "hero.png"))).toEqual({ width: 1600, height: 840 });
    }
  });

  it("20261223150300_blog_house_overlay_title_hero_alts.sql updates hero_image_alt only", () => {
    expect(ALT_SQL).not.toContain("\u2014");
    expect(ALT_SQL).not.toMatch(/hero_image_url\s*=/);
    expect(ALT_SQL).not.toMatch(/published_at\s*=/);
    expect(ALT_SQL.match(/update public\.posts/g)).toHaveLength(2);
    for (const slug of SLUGS) {
      expect(ALT_SQL).toContain(slug);
      expect(ALT_SQL).toContain(TITLE_HERO_ALT);
    }
  });
});