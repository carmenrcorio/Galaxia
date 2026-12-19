import type { Metadata } from "next";
import { CosmicBackground } from "../../components/cosmic-background";
import { LegalDocument } from "../../components/legal-document";
import { MarketingNavShell } from "../../components/marketing/marketing-nav-shell";
import { WebPageJsonLd } from "../../components/marketing/webpage-json-ld";
import { readLegalMarkdown } from "../../lib/legal-content";

const TITLE = "Terms of Service · Galaxia";
const DESCRIPTION =
  "Terms for using Galaxia, including accounts, the nature of the Service, adding other people, billing, and limits on our liability.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/terms"
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Galaxia",
    type: "website",
    url: "/terms",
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
 * Renders the reviewed Terms of Service (content/legal/terms-of-service.md)
 * verbatim. Public route — not in middleware's matcher, so it's reachable
 * without auth or Supabase config. See LegalDocument for the rendering
 * approach; do not hand-edit the wording here, edit the source markdown.
 */
export default function TermsPage() {
  const markdown = readLegalMarkdown("terms-of-service.md");
  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      <CosmicBackground />
      <WebPageJsonLd path="/terms" name={TITLE} description={DESCRIPTION} />
      <MarketingNavShell />
      <main className="container legal-page" style={{ position: "relative", zIndex: 2 }}>
        <LegalDocument markdown={markdown} />
      </main>
    </div>
  );
}
