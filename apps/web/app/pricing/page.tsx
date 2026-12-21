import type { Metadata } from "next";
import { CosmicBackground } from "../../components/cosmic-background-lazy";
import { CloseSection } from "../../components/marketing/close-section";
import { MarketingNavShell } from "../../components/marketing/marketing-nav-shell";
import { PricingSection } from "../../components/marketing/pricing-section";
import { RelatedLinks } from "../../components/marketing/related-links";
import { RevealObserver } from "../../components/marketing/reveal-observer";
import { MarketingAtfCta } from "../../components/marketing/marketing-atf-cta";
import { SectionPageIntro } from "../../components/marketing/section-page-intro";
import { PRICING_ATF_CTA } from "../../lib/marketing-page-cta";
import { SiteFooter } from "../../components/marketing/site-footer";
import { JsonLd } from "../../components/seo/json-ld";
import { WebPageJsonLd } from "../../components/marketing/webpage-json-ld";
import { RELATED_LINKS } from "../../lib/nav-links";
import { PRICING_JSON_LD } from "../../lib/pricing-json-ld";

const TITLE = "Galaxia Pricing";
const DESCRIPTION =
  "One plan. $9.99 per month. Vela, the AI guide, is included and never charged per message. Without an account, anyone can run a real chart.";

/**
 * Standalone page for the former homepage `#pricing` anchor section (see
 * <PricingSection>). The homepage itself no longer renders this section in
 * full — see the removal notes in app/page.tsx — so this is the only
 * indexable pricing URL for the product.
 */
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Galaxia",
    type: "website",
    url: "/pricing",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Galaxia: astrology to understand the people in your life" }]
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Galaxia: astrology to understand the people in your life" }]
  }
};

export default function PricingPage() {
  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      <WebPageJsonLd path="/pricing" name={TITLE} description={DESCRIPTION} />
      <JsonLd data={PRICING_JSON_LD} />
      <CosmicBackground />
      <RevealObserver />
      <MarketingNavShell />
      <main className="marketing" style={{ position: "relative", zIndex: 2 }}>
                <SectionPageIntro title="One Honest Plan" lede={DESCRIPTION} />
        <MarketingAtfCta cta={PRICING_ATF_CTA} />
        <PricingSection />
        <RelatedLinks heading="Keep exploring" links={RELATED_LINKS.pricing} />
        <CloseSection />
      </main>
      <SiteFooter />
    </div>
  );
}
