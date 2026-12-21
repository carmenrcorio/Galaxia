import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  HOMEPAGE_DESCRIPTION,
  HOMEPAGE_JSON_LD_DESCRIPTION,
  HOMEPAGE_META_DESCRIPTION,
  HOMEPAGE_TAGLINE,
  HOMEPAGE_TITLE,
} from "./homepage-seo";
import { FEATURE_TEASER_LINKS, HERO_HOW_IT_WORKS, MARKETING_NAV_GET_STARTED, MARKETING_NAV_LOGIN } from "./nav-links";

const WEB_ROOT = join(__dirname, "..");

function read(relPath: string): string {
  return readFileSync(join(WEB_ROOT, relPath), "utf8");
}

describe("homepage outcome-led copy", () => {
  it("locks the founder-specified title and description", () => {
    expect(HOMEPAGE_TAGLINE).toBe("Your Life. Your People. Your Galaxy.");
    expect(HOMEPAGE_TITLE).toBe("Your Life. Your People. Your Galaxy. | Galaxia");
    expect(HOMEPAGE_DESCRIPTION).toBe(
      "Your Life. Your People. Your Galaxy. Galaxia computes the real birth chart of everyone in your life (your partner, your parents, your friends, the ones you have lost) and tells you what each of them needs from you. Real astrology, plain language, no horoscopes.",
    );
    expect(HOMEPAGE_JSON_LD_DESCRIPTION).toBe(
      "Galaxia computes the real birth chart of everyone in your life (your partner, your parents, your friends, the ones you have lost) and tells you what each of them needs from you. Real astrology, plain language, no horoscopes.",
    );
    expect(HOMEPAGE_TITLE.startsWith(HOMEPAGE_TAGLINE)).toBe(true);
    expect(HOMEPAGE_DESCRIPTION.startsWith(HOMEPAGE_TAGLINE)).toBe(true);
    expect(HOMEPAGE_TITLE.includes("\u2014")).toBe(false);
    expect(HOMEPAGE_DESCRIPTION.includes("\u2014")).toBe(false);
    expect(HOMEPAGE_JSON_LD_DESCRIPTION.includes("\u2014")).toBe(false);
    expect(HOMEPAGE_META_DESCRIPTION.length).toBeLessThanOrEqual(160);
    expect(HOMEPAGE_META_DESCRIPTION.includes("\u2014")).toBe(false);
    expect(read("app/page.tsx")).toContain("HOMEPAGE_META_DESCRIPTION");
  });

  it("renders the headline, unified value proposition, and how-it-works cue", () => {
    const src = read("components/marketing/hero.tsx");
    expect(src).toContain("Your Life. Your People. Your Galaxy.");
    expect(src).not.toContain("Galaxia · your inner circle");
    expect(src).not.toContain("YOUR INNER CIRCLE");
    expect(src).not.toContain("Your Inner Circle");
    expect(src).toContain('Better understand the people <em className="hero-h1__accent">in your life</em>');
    expect(src).not.toContain("Better understand the people in your life.");
    expect(src).toContain("Build a real chart for everyone who matters: your loved ones, your colleagues, even the ones you've lost, and learn who they are at their core.");
    expect(src).toContain("Yes, it's real astrology. We won't tell you to avoid Geminis. We'll help you actually understand one.");
    expect(src).not.toContain("hero-copy-defense");
    expect(src).not.toContain("Build a real chart for your partner, your mother, your difficult colleague");
    expect(src).not.toContain("Yes, it uses astrology.");
    expect(src).not.toContain("we'll tell you how to talk to one.");
    expect(src).not.toContain("Galaxia builds a real chart for every person in your life, your partner,");
    expect(src).not.toContain("No card required · Works with just a birth date");
    expect(src).not.toContain("No card. Works with just a birth date.");
    expect(src).not.toContain("HERO_PRIMARY_CTA");
    expect(src).not.toContain("See someone's chart free");
    expect(src).not.toContain("{MARKETING_NAV_LOGIN.label}");
    expect(src).toContain("{HERO_HOW_IT_WORKS.label}");
    expect(src).toContain("<QuickChartEntry />");
    expect(src).not.toContain("The sky has been used to explain ourselves for three thousand years.");
    expect(src).not.toContain("We pointed it at the people we love instead.");
    const withoutComments = src.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(withoutComments).not.toContain("The night sky belongs to everyone.");
    expect(withoutComments).not.toContain("Every app like this is about you.");
    const copyIdx = withoutComments.indexOf("Build a real chart for everyone who matters");
    const defenseIdx = withoutComments.indexOf("Yes, it's real astrology.");
    const cueIdx = withoutComments.indexOf("{HERO_HOW_IT_WORKS.label}");
    const chartIdx = withoutComments.indexOf("<QuickChartEntry />");
    expect(copyIdx).toBeGreaterThan(-1);
    expect(defenseIdx).toBeGreaterThan(copyIdx);
    expect(cueIdx).toBeGreaterThan(defenseIdx);
    expect(chartIdx).toBeGreaterThan(cueIdx);
    expect(HERO_HOW_IT_WORKS).toEqual({ href: "/#how", label: "See how it works" });
    expect(MARKETING_NAV_LOGIN).toEqual({ href: "/login", label: "Log in" });
    expect(MARKETING_NAV_GET_STARTED.href).toBe("/pricing");
    expect(MARKETING_NAV_GET_STARTED.label).toBe("Get started");
    const nav = read("components/marketing/marketing-nav.tsx");
    expect(nav).toContain("{MARKETING_NAV_LOGIN.label}");
    expect(nav).toMatch(/MARKETING_NAV_(GET_STARTED|SIGNUP)\.label/);
    const css = read("app/globals.css");
    expect(css).toMatch(
      /\.marketing \.hero-h1 em\.hero-h1__accent\s*\{\s*color:\s*var\(--gold\);/,
    );
    expect(css).not.toContain(".lede.hero-copy-defense");
    expect(css).not.toContain(".hero-cta-note");
    expect(css).not.toContain(".hero-cta-primary");
    expect(css).not.toContain(".hero-secondary");
    expect(css).toMatch(/\.hero-scroll-cue\s*\{[^}]*color:\s*var\(--gold\)/);
    expect(css).toMatch(/\.hero-scroll-cue:hover svg\s*\{\s*animation:\s*bob/);
  });

  it("keeps teaser destinations wired from nav config", () => {
    expect(FEATURE_TEASER_LINKS.map((l) => l.href)).toEqual([
      "/methodology",
      "/why-galaxia",
      "/generations",
      "/meet-vela",
      "/security",
      "/pricing",
      "/sign-pairs",
    ]);
    expect(FEATURE_TEASER_LINKS[0].label).toBe("See the method");
    const src = read("components/marketing/feature-teasers.tsx");
    expect(src).toContain("FEATURE_TEASER_LINKS[0].href");
    expect(src).toContain("FEATURE_TEASER_LINKS[5].href");
    expect(src).toContain("FEATURE_TEASER_LINKS[6].href");
    expect(src).toContain("How we compute this");
    expect(src).toMatch(/How we compute this[\s\S]*FOUNDER-REVIEW/);
  });

  it("keeps the night-sky line on the Why Galaxia surface", () => {
    const src = read("components/marketing/why-section.tsx");
    expect(src).toContain("The night sky belongs to everyone.");
  });

  it("locks the closing hero slogan with italic gold on the terminal beat", () => {
    const src = read("components/marketing/close-section.tsx");
    const headline = "Your Life. Your People. <em>Your Galaxy.</em>";
    expect(src).toContain(headline);
    expect(src).not.toContain("The small, bright,");
    expect(src).not.toContain("irreplaceable");
    expect(src).not.toContain("Your life.");
    expect(headline.includes("\u2014")).toBe(false);
  });
});
