"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CosmicBackground } from "../components/cosmic-background";
import { MarketingNav } from "../components/marketing/marketing-nav";
import { NOT_FOUND_LINKS } from "../lib/nav-links";

/**
 * Segment error boundary. Same exit links as app/not-found.tsx plus Try again.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      <CosmicBackground />
      <MarketingNav />
      <main className="container" style={{ position: "relative", zIndex: 2, paddingTop: 24, maxWidth: 620 }}>
        <p className="eyebrow">404</p>
        <h1 className="page-title" style={{ marginBottom: 12 }}>
          This page drifted out of orbit
        </h1>
        <p className="muted" style={{ lineHeight: 1.65, marginBottom: 24 }}>
          The link may be outdated, or the address may be mistyped. Your account and chart data are still safe.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
          <button type="button" className="pill-link" onClick={() => reset()}>
            Try again
          </button>
          <Link href={NOT_FOUND_LINKS[0].href as never} className="pill-link">
            {NOT_FOUND_LINKS[0].label}
          </Link>
          <Link href={NOT_FOUND_LINKS[1].href as never} className="pill-link pill-link--gold">
            {NOT_FOUND_LINKS[1].label}
          </Link>
        </div>
      </main>
    </div>
  );
}