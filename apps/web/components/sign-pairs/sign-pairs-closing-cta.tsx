"use client";

import Link from "next/link";
import { COMPARE_CHARTS_CLOSING_CTA } from "../../lib/blog-cta";
import { trackSignPairCtaClick } from "../../lib/sign-pairs/analytics";

export function SignPairsClosingCta() {
  const cta = COMPARE_CHARTS_CLOSING_CTA;
  return (
    <section className="article-closing-cta" aria-labelledby="sign-pairs-closing-cta-heading">
      <h2 id="sign-pairs-closing-cta-heading" className="article-closing-cta-title">
        {cta.heading}
      </h2>
      <p>{cta.body}</p>
      <Link
        href={cta.href as never}
        className="btn-primary"
        onClick={() => trackSignPairCtaClick("closing")}
      >
        {cta.button}
      </Link>
    </section>
  );
}