"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { MARKETING_NAV_SIGNUP } from "../lib/nav-links";
import { CosmicBackground } from "./cosmic-background-lazy";
import { TimezoneSync } from "./timezone-sync";
import { TrialBanner } from "./trial-banner";

/**
 * Shared shell for the public Quick Chart pages (/chart, /chart/compare):
 * cosmic background, a compact top wordmark, and a quiet persistent footer.
 *
 * The chrome is auth-aware. For anonymous visitors (the default, and while the
 * viewer check is still loading) it is EXACTLY the acquisition funnel it has
 * always been: a "Log in" pill and a persistent "Sign up to build your galaxy"
 * footer — not a paywall, never intrusive. For a recognized logged-in user
 * (`authed`) the marketing chrome is replaced by the in-app shell (AppNav,
 * TrialBanner, TimezoneSync) so they never leave the product. Signup CTAs
 * are not shown to someone who already has an account.
 */
export function QuickChartShell({
  eyebrow, title, authed = false, children
}: { eyebrow: string; title: string; authed?: boolean; children: ReactNode }) {
  if (authed) {
    return (
      <div style={{ position: "relative", minHeight: "100vh" }}>
        <CosmicBackground />
        <div style={{ position: "relative", zIndex: 2 }}>
          <TrialBanner />
          <TimezoneSync />
          <main className="app-content" style={{ maxWidth: 640 }}>
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="page-title" style={{ marginBottom: 6 }}>{title}</h1>
            {children}
          </main>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: "relative", minHeight: "100vh", paddingBottom: 64 }}>
      <CosmicBackground />

      <main className="container" style={{ position: "relative", zIndex: 2, paddingTop: 24, paddingBottom: 40, maxWidth: 640 }}>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="page-title" style={{ marginBottom: 6 }}>{title}</h1>
        {children}
      </main>

      <div className="no-print" style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 30,
        background: "linear-gradient(180deg, transparent, rgba(10,7,23,.94) 40%)",
        borderTop: "1px solid rgba(183,154,216,.12)", padding: "10px 0"
      }}>
        <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontFamily: "var(--serif)", fontSize: ".92rem", color: "var(--gold)" }}>Galaxia</span>
          <Link href={MARKETING_NAV_SIGNUP.href as never} style={{ color: "var(--mist)", fontSize: ".82rem", textDecoration: "none" }}>
            Sign up to build your galaxy →
          </Link>
        </div>
      </div>
    </div>
  );
}
