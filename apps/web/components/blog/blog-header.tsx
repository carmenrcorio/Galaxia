import { MarketingNavShell } from "../marketing/marketing-nav-shell";

/**
 * Persistent header for blog surfaces (`/blog`, `/blog/[category]`, and every
 * individual post under `app/<slug>/page.tsx`). Renders the same marketing nav
 * as the rest of the public site, including the Try it and Learn menus.
 */
export function BlogHeader() {
  return <MarketingNavShell />;
}