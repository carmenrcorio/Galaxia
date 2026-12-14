import type { JsonLdObject } from "../../components/seo/json-ld";
import { publicEnv } from "../env";
import { pairPageDescriptionFromSlug, pairPageTitleFromSlug } from "./metadata";

const SITE_URL = publicEnv.siteUrl || "https://galaxia-three.vercel.app";

/** Article JSON-LD for an indexable sign-pair page (matches blog Article shape). */
export function buildSignPairArticleJsonLd(pairSlug: string): JsonLdObject {
  const title = pairPageTitleFromSlug(pairSlug);
  const description = pairPageDescriptionFromSlug(pairSlug);
  const url = `${SITE_URL}/sign-pairs/${pairSlug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    author: {
      "@type": "Organization",
      name: "Galaxia",
    },
    publisher: {
      "@type": "Organization",
      name: "Galaxia",
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  };
}