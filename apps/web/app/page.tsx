import type { Metadata } from "next";
import { JsonLd } from "../components/seo/json-ld";
import { CosmicBackground } from "../components/cosmic-background-lazy";
import { CloseSection } from "../components/marketing/close-section";
import { FaqSection } from "../components/marketing/faq-section";
import { FeatureTeasers } from "../components/marketing/feature-teasers";
import { FeaturesSection } from "../components/marketing/features-section";
import { HashRedirect } from "../components/marketing/hash-redirect";
import { Hero } from "../components/marketing/hero";
import { MarketingNavShell } from "../components/marketing/marketing-nav-shell";
import { RevealObserver } from "../components/marketing/reveal-observer";
import { SiteFooter } from "../components/marketing/site-footer";
import { HOMEPAGE_DESCRIPTION, HOMEPAGE_META_DESCRIPTION, HOMEPAGE_TITLE } from "../lib/homepage-seo";
import { HOMEPAGE_FAQ_JSON_LD } from "../lib/homepage-faq-json-ld";
import { SOFTWARE_APPLICATION_JSON_LD } from "../lib/homepage-software-application-json-ld";

const TITLE = HOMEPAGE_TITLE;
const META_DESCRIPTION = HOMEPAGE_META_DESCRIPTION;
const SOCIAL_DESCRIPTION = HOMEPAGE_DESCRIPTION;

/**
 * Page-specific metadata for `/` — the link every launch post (Reddit, etc.)
 * actually points at. Defining `openGraph`/`twitter` here fully replaces the
 * generic defaults from `app/layout.tsx` (Next merges metadata per
 * top-level key, not deep-per-field), so this restates the same branded
 * `og-image.png` rather than relying on inheritance, while giving the tab
 * title and crawler preview real, page-specific copy instead of the bare
 * "Galaxia" every other route falls back to.
 */
export const metadata: Metadata = {
  title: TITLE,
  description: META_DESCRIPTION,
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: TITLE,
    description: SOCIAL_DESCRIPTION,
    siteName: "Galaxia",
    type: "website",
    url: "/",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Galaxia: astrology to understand the people in your life" }]
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: SOCIAL_DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Galaxia: astrology to understand the people in your life" }]
  }
};

/**
 * Marketing landing page — a concise hub, not the whole story. Used to carry
 * every section in full (The shift, The edge, Remembrance, why-not-a-
 * horoscope-app, How it works, Vela, Trust, Pricing, FAQ, Close — see
 * CHANGELOG.md for that rebuild's history). Those five feature sections
 * (#shift, #generations, #vela, #trust, #pricing) now each have their own
 * standalone page — app/why-galaxia, app/generations, app/meet-vela,
 * app/security, app/pricing — and this page only carries a condensed,
 * 2-3-sentence preview of each (FeatureTeasers) linking out to the real
 * thing. `HashRedirect` sends a bookmarked `/#generations`-style link on to
 * wherever that content now lives, since a hash fragment never reaches the
 * server for a normal route-based redirect to catch.
 *
 * Kept in full here: Hero (layer-one ATF: outcome first), How it works
 * (`#how` / FeaturesSection: layer two, real astrology vocabulary), the
 * teaser grid, FAQ, the final CTA, and the footer. Title/description come
 * from `homepage-seo.ts`; the description and JSON-LD keep astrology.
 * The SoftwareApplication schema (`SOFTWARE_APPLICATION_JSON_LD`) stays
 * homepage-only — each standalone page has its own WebPage schema instead
 * (see components/marketing/webpage-json-ld.tsx).
 */
export default function HomePage() {
  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      <JsonLd data={[SOFTWARE_APPLICATION_JSON_LD, HOMEPAGE_FAQ_JSON_LD]} />
      <CosmicBackground />
      <RevealObserver />
      <HashRedirect />
      <MarketingNavShell />
      <main className="marketing" style={{ position: "relative", zIndex: 2 }}>
        <Hero />
        <FeaturesSection />
        <FeatureTeasers />
        <FaqSection />
        <CloseSection />
      </main>
      <SiteFooter />
    </div>
  );
}
