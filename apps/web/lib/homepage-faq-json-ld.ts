import type { JsonLdObject } from "../components/seo/json-ld";
import { publicEnv } from "./env";
import { HOMEPAGE_FAQ_ITEMS } from "./faq-copy";

const SITE_URL = publicEnv.siteUrl || "https://galaxiamea.com";

/** FAQPage schema for the homepage `#faq` accordion — homepage-only. */
export const HOMEPAGE_FAQ_JSON_LD: JsonLdObject = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOMEPAGE_FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
  url: SITE_URL,
};