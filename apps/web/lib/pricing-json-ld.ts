import type { JsonLdObject } from "../components/seo/json-ld";
import { publicEnv } from "./env";

const SITE_URL = publicEnv.siteUrl || "https://galaxiamea.com";

const PRODUCT_NAME = "Galaxia subscription";
const PRODUCT_DESCRIPTION =
  "Monthly access to Galaxia: real birth charts for everyone in your life, relationship mapping, and Vela guidance. 14-day trial, then $9.99 per month.";

/** Product + Offer schema for `/pricing` (pricing page only). */
export const PRICING_JSON_LD: JsonLdObject = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: PRODUCT_NAME,
  description: PRODUCT_DESCRIPTION,
  brand: { "@type": "Brand", name: "Galaxia" },
  offers: {
    "@type": "Offer",
    url: `${SITE_URL}/pricing`,
    price: "9.99",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    description: "14 day trial, then $9.99 per month. Vela included with no per-message fees.",
  },
};