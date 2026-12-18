import type { Metadata } from "next";
import { Suspense } from "react";
import { CosmicBackground } from "../../components/cosmic-background";
import { MarketingNavShell } from "../../components/marketing/marketing-nav-shell";
import { RevealObserver } from "../../components/marketing/reveal-observer";
import { SectionPageIntro } from "../../components/marketing/section-page-intro";
import { SiteFooter } from "../../components/marketing/site-footer";
import { SignPairsExplorerHost } from "./sign-pairs-explorer-host";

const PATH = "/sign-pairs";

// FOUNDER-REVIEW
const TITLE = "Sign pair explorer";
// FOUNDER-REVIEW
const DESCRIPTION =
  "Pick two Sun signs and a relationship type to read what that pairing tends to look like. Sun signs are one layer of a full birth chart.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  robots: { index: false, follow: true },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Galaxia",
    type: "website",
    url: PATH,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Galaxia: astrology to understand the people in your life",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Galaxia: astrology to understand the people in your life",
      },
    ],
  },
};

export default function SignPairsPage() {
  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      <CosmicBackground />
      <RevealObserver />
      <MarketingNavShell />
      <main className="marketing sign-pairs-page" style={{ position: "relative", zIndex: 2 }}>
        <SectionPageIntro
          title={TITLE}
          lede="Choose two Sun signs, pick love, friendship, family, work or friction, and read a short note on what that pairing tends to look like."
        />
        <div className="container">
          <Suspense fallback={<div className="sign-pairs-explorer sign-pairs-explorer--fallback" aria-hidden="true" />}>
            <SignPairsExplorerHost />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}