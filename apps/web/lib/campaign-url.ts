import { SITE_ORIGIN } from "./blog-metadata";

export interface UtmParams {
  source: string;
  medium: string;
  campaign: string;
  content?: string;
}

/**
 * Append standard UTM query params so Vercel Analytics can separate
 * owned campaigns from organic Google traffic.
 */
export function withUtm(pathOrUrl: string, utm: UtmParams): string {
  const absolute = pathOrUrl.startsWith("http") ? pathOrUrl : `${SITE_ORIGIN}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
  const url = new URL(absolute);
  url.searchParams.set("utm_source", utm.source);
  url.searchParams.set("utm_medium", utm.medium);
  url.searchParams.set("utm_campaign", utm.campaign);
  if (utm.content) url.searchParams.set("utm_content", utm.content);
  return url.toString();
}

/** Copy-paste URLs for posts Carmen controls (social, newsletters, outreach). */
export const CAMPAIGN_ENTRY_URLS = {
  chartTwitter: withUtm("/chart", { source: "twitter", medium: "social", campaign: "free_chart" }),
  chartLinkedIn: withUtm("/chart", { source: "linkedin", medium: "social", campaign: "free_chart" }),
  chartReddit: withUtm("/chart", { source: "reddit", medium: "social", campaign: "free_chart" }),
  memorialSeo: withUtm("/reading-chart-of-someone-who-died", {
    source: "google",
    medium: "organic",
    campaign: "memorial_post",
    content: "cta_chart"
  }),
  homepageNewsletter: withUtm("/", { source: "newsletter", medium: "email", campaign: "galaxia_notes" })
} as const;