import type { MetadataRoute } from "next";

/**
 * Optional sitemap hints for crawlers. Values are conservative defaults —
 * posts and pair pages override `lastModified` elsewhere.
 */
export function sitemapEntryForRoute(
  route: string,
): Pick<MetadataRoute.Sitemap[number], "changeFrequency" | "priority"> {
  if (route === "/") {
    return { changeFrequency: "weekly", priority: 1 };
  }
  if (route === "/chart" || route === "/chart/compare" || route.startsWith("/sign-pairs/")) {
    return { changeFrequency: "monthly", priority: 0.9 };
  }
  if (
    route === "/pricing" ||
    route === "/blog" ||
    route === "/why-galaxia" ||
    route === "/generations" ||
    route === "/meet-vela"
  ) {
    return { changeFrequency: "monthly", priority: 0.85 };
  }
  if (
    route.startsWith("/blog/") ||
    route === "/learn" ||
    route === "/methodology" ||
    route === "/glossary" ||
    route === "/sign-pairs"
  ) {
    return { changeFrequency: "monthly", priority: 0.75 };
  }
  if (route === "/privacy" || route === "/terms") {
    return { changeFrequency: "yearly", priority: 0.3 };
  }
  return { changeFrequency: "monthly", priority: 0.7 };
}