import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CAMPAIGN_ENTRY_URLS } from "./campaign-url";
import { FUNNEL_EVENTS } from "./funnel-analytics";

const REPO = join(__dirname, "..");

function read(rel: string): string {
  return readFileSync(join(REPO, rel), "utf8");
}

describe("Vercel review — blog /[slug] static delivery", () => {
  const slugPage = read("app/[slug]/page.tsx");

  it("prebuilds published posts and uses a long ISR window", () => {
    expect(slugPage).toContain("generateStaticParams");
    expect(slugPage).toContain("getPublishedPosts");
    expect(slugPage).toMatch(/revalidate\s*=\s*3600/);
  });

  it("caches Supabase reads in lib/blog.ts", () => {
    const blog = read("lib/blog.ts");
    expect(blog).toContain("unstable_cache");
    expect(blog).toContain("BLOG_POST_REVALIDATE_SEC");
  });
});

describe("Vercel review — funnel analytics events", () => {
  it("tracks chart and blog capture milestones", () => {
    expect(FUNNEL_EVENTS.chartFirstInteraction).toBe("chart_first_interaction");
    expect(FUNNEL_EVENTS.chartCompleted).toBe("chart_completed");
    expect(read("app/chart/quick-chart-page.tsx")).toContain("FUNNEL_EVENTS.chartFirstInteraction");
    expect(read("components/blog/chart-reading-capture.tsx")).toContain("FUNNEL_EVENTS.blogChartPromptShown");
    expect(read("components/chart-lead-capture.tsx")).toContain("promptTracked.current = true");
  });
});

describe("Vercel review — landing CTAs and campaign URLs", () => {
  it("puts a chart button above the fold on the homepage hero", () => {
    expect(read("components/marketing/hero.tsx")).toContain("HOMEPAGE_ATF_CTA");
  });

  it("ships UTM-tagged URLs for owned channels", () => {
    expect(CAMPAIGN_ENTRY_URLS.chartTwitter).toContain("utm_source=twitter");
    expect(CAMPAIGN_ENTRY_URLS.chartTwitter).toContain("/chart");
  });
});

describe("Vercel review — abuse caps on email POST routes", () => {
  it("rate-limits chart-lead and blog capture in middleware before handlers run", () => {
    const mw = read("middleware.ts");
    expect(mw).toContain("/api/blog/chart-reading-capture");
    expect(mw).toContain("EMAIL_POST_RATE_LIMIT_MAX");
  });

  it("honeypots chart-lead and blog capture APIs", () => {
    expect(read("app/api/chart-lead/route.ts")).toContain("honeypotTripped");
    expect(read("app/api/blog/chart-reading-capture/route.ts")).toContain("honeypotTripped");
  });
});