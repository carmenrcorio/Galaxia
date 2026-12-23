import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SQL = readFileSync(
  join(__dirname, "../../../supabase/migrations/20261223140630_blog_house_overlay_post_heroes.sql"),
  "utf8"
);

const PUBLIC = join(__dirname, "../public/blog");

const ALTS: Record<string, string> = {
  "fourth-house-synastry-overlays":
    "Decorative illustration: a gold house outline above curved teal roots, with a pale crescent and faint rings on a starry navy field, suggesting home and private comfort.",
  "eighth-house-synastry-overlays":
    "Decorative illustration: two soft overlapping circles in teal and lavender with a small gold point where they meet, linked by thin lines on a dark starfield, suggesting layered closeness."
};

function pngSize(path: string): { width: number; height: number } {
  const buf = readFileSync(path);
  expect(buf.toString("ascii", 1, 4)).toBe("PNG");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

describe("20261223140630_blog_house_overlay_post_heroes.sql", () => {
  it("sets local hero url and alt for both house-overlay posts", () => {
    expect(SQL).not.toContain("\u2014");
    expect(SQL).not.toMatch(/published_at\s*=/);
    expect(SQL).not.toMatch(/updated_at\s*=/);
    expect(SQL.match(/update public\.posts/g)).toHaveLength(2);
    for (const [slug, alt] of Object.entries(ALTS)) {
      const url = `/blog/${slug}/hero.png`;
      expect(SQL).toContain(`hero_image_url = '${url}'`);
      expect(SQL).toContain(alt);
      expect(existsSync(join(PUBLIC, slug, "hero.png"))).toBe(true);
      expect(pngSize(join(PUBLIC, slug, "hero.png"))).toEqual({ width: 1600, height: 840 });
    }
  });
});