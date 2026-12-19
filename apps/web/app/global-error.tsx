"use client";

import * as Sentry from "@sentry/nextjs";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import { useEffect } from "react";
import { MarketingNav } from "../components/marketing/marketing-nav";
import { NOT_FOUND_LINKS } from "../lib/nav-links";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  adjustFontFallback: true,
  axes: ["opsz"],
  variable: "--font-fraunces",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-inter",
});

/**
 * Root error boundary. Next.js requires this file to render its own
 * `<html>`/`<body>` because it replaces the root layout.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body className={`${inter.variable} ${fraunces.variable}`}>
        <MarketingNav />
        <main className="container" style={{ position: "relative", zIndex: 2, paddingTop: 24, maxWidth: 620 }}>
          <p className="eyebrow">404</p>
          <h1 className="page-title" style={{ marginBottom: 12 }}>
            This page drifted out of orbit
          </h1>
          <p className="muted" style={{ lineHeight: 1.65, marginBottom: 24 }}>
            The link may be outdated, or the address may be mistyped. Your account and chart data are still safe.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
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
      </body>
    </html>
  );
}