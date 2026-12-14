"use client";

import Link from "next/link";
import { trackSignPairCtaClick } from "../../lib/sign-pairs/analytics";

export function SignPairsInlineCta() {
  return (
    <p className="sign-pair-inline-cta">
      <Link href="/chart/compare" onClick={() => trackSignPairCtaClick("inline")}>
        See how this plays out in your own chart &rarr;
      </Link>
    </p>
  );
}