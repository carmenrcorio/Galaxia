import type { MetadataRoute } from "next";
import { publicEnv } from "../lib/env";
import { BLOG_CATEGORIES, getPublishedPosts } from "../lib/blog";
import { sitemapEntryForRoute } from "../lib/sitemap-priority";
import { signPairSitemapPaths } from "../lib/sign-pairs/sitemap-paths";

// Same window as /blog and /[slug]. Without this, Next caches sitemap.xml
// at build time, so a post inserted after the deploy stays out of the
// sitemap until the next build.
export const revalidate = 60;

// Same base URL as `metadataBase` in app/layout.tsx (see PR #153) — falls back
// to the prod URL when NEXT_PUBLIC_SITE_URL is unset, so this never emits
// relative/broken <loc> entries.
const SITE_URL = publicEnv.siteUrl || "https://galaxia-three.vercel.app";

/**
 * Every real, public, indexable route. Deliberately excludes:
 *   - /admin/** (internal only)
 *   - /account/**, /app/**, /welcome, /start, /subscribe (auth-gated —
 *     middleware.ts redirects a signed-out visitor to /login for all of these)
 *   - /invite/[token], /connect/[token], /s/[token], /r/[slug] (per-invite/per-share/
 *     per-referral pages, not general content — see route comments)
 *   - /auth/callback (an OAuth redirect target, not a page)
 *   - /login, /signup (thin auth-only forms — no unique content to rank on,
 *     so they add crawl weight without any SEO value)
 *
 * `/why-galaxia`, `/generations`, `/meet-vela`, `/security`, and `/pricing`
 * were homepage anchors (#shift, #generations, #vela, #trust, #pricing);
 * each now has its own standalone route (a bookmarked `/#generations`-style
 * link redirects there client-side — see components/marketing/hash-
 * redirect.tsx) and is listed here like any other page. `/for-work` is a
 * new standalone professional-use page (not a former homepage anchor).
 * `/glossary` is a static public term list (no posts table read).
 * `/methodology` publishes the chart engine method (ephemeris, houses, orbs).
 *
 * Post URLs (`/${slug}`) are read from the `posts` table
 * (getPublishedPosts — published rows only, via lib/blog.ts) rather than
 * hardcoded, now that they come from the admin editor (/admin/posts)
 * instead of a static per-article route folder. A new post appears here
 * on the same 60s window as /blog — no sitemap edit needed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = [
    "/",
    "/why-galaxia",
    "/generations",
    "/meet-vela",
    "/for-work",
    "/press",
    "/security",
    "/pricing",
    "/blog",
    "/glossary",
    "/learn",
    "/methodology",
    "/method",
    ...BLOG_CATEGORIES.map((c) => `/blog/${c.slug}`),
    "/privacy",
    "/terms",
    "/download",
    "/chart",
    "/chart/compare",
    "/sign-pairs",
  ];

  const posts = await getPublishedPosts();
  const signPairs = signPairSitemapPaths();

  return [
    ...routes.map((route) => ({
      url: `${SITE_URL}${route}`,
      lastModified: new Date(),
      ...sitemapEntryForRoute(route),
    })),
    ...signPairs.map((route) => ({
      url: `${SITE_URL}${route}`,
      lastModified: new Date(),
      ...sitemapEntryForRoute(route),
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/${post.slug}`,
      lastModified: post.publishedAt ? new Date(post.publishedAt) : new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }))
  ];
}
