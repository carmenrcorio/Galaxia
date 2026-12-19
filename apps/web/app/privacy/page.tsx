import type { Metadata } from "next";
import { CosmicBackground } from "../../components/cosmic-background";
import { LegalDocument } from "../../components/legal-document";
import { MarketingNavShell } from "../../components/marketing/marketing-nav-shell";
import { WebPageJsonLd } from "../../components/marketing/webpage-json-ld";
import { readLegalMarkdown } from "../../lib/legal-content";

const TITLE = "Privacy Policy · Galaxia";
const DESCRIPTION =
  "How Galaxia collects, uses, and protects birth data about you and the people you add, and what we never do with that information.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/privacy"
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Galaxia",
    type: "website",
    url: "/privacy",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Galaxia: astrology to understand the people in your life" }]
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Galaxia: astrology to understand the people in your life" }]
  }
};

/**
 * Renders the reviewed Privacy Policy (content/legal/privacy-policy.md)
 * verbatim. Public route — not in middleware's matcher, so it's reachable
 * without auth or Supabase config. See LegalDocument for the rendering
 * approach; do not hand-edit the wording here, edit the source markdown.
 */
export default function PrivacyPage() {
  const markdown = readLegalMarkdown("privacy-policy.md");
  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      <CosmicBackground />
      <WebPageJsonLd path="/privacy" name={TITLE} description={DESCRIPTION} />
      <MarketingNavShell />
      <main className="container legal-page" style={{ position: "relative", zIndex: 2 }}>
        <LegalDocument markdown={markdown} />
      </main>
    </div>
  );
}
