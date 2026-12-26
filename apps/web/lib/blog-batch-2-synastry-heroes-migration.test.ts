import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SQL = readFileSync(
  join(
    __dirname,
    "../../../supabase/migrations/20261226153100_blog_batch_2_synastry_post_heroes.sql"
  ),
  "utf8"
);

const PUBLIC = join(__dirname, "../public/blog");

const TITLE_HERO_ALT =
  "Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.";

const SLUGS = ["mercury-synastry", "mars-synastry-conflict"] as const;

function pngSize(path: string): { width: number; height: number } {
  const buf = readFileSync(path);
  expect(buf.toString("ascii", 1, 4)).toBe("PNG");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

describe("blog batch 2 synastry post heroes", () => {
  it("sets local hero urls and ships title-on-navy PNGs (1600×840)", () => {
    expect(SQL).not.toContain("\u2014");
    expect(SQL).not.toMatch(/published_at\s*=/);
    expect(SQL).not.toMatch(/updated_at\s*=/);
    expect(SQL.match(/update public\.posts/g)).toHaveLength(2);
    for (const slug of SLUGS) {
      const url = `/blog/${slug}/hero.png`;
      expect(SQL).toContain(`hero_image_url = '${url}'`);
      expect(SQL).toContain(TITLE_HERO_ALT);
      expect(existsSync(join(PUBLIC, slug, "hero.png"))).toBe(true);
      expect(pngSize(join(PUBLIC, slug, "hero.png"))).toEqual({ width: 1600, height: 840 });
    }
  });
});