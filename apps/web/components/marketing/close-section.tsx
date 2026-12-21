import Link from "next/link";
import { HOMEPAGE_ATF_CTA } from "../../lib/marketing-page-cta";
import { MARKETING_NAV_GET_STARTED } from "../../lib/nav-links";

/** Footer CTA — chart first (no-signup try), then pricing for people ready to subscribe. */
export function CloseSection() {
  return (
    <section className="container close" id="join">
            <h2 className="close-h reveal">Your Life. Your People. <em>Your Galaxy.</em></h2>
      <div className="close-cta reveal" style={{ display: "grid", gap: 12, justifyItems: "center" }}>
        <Link href={HOMEPAGE_ATF_CTA.href as never} className="btn-primary">{HOMEPAGE_ATF_CTA.label}</Link>
        <Link href={MARKETING_NAV_GET_STARTED.href as never} className="pill-link">{MARKETING_NAV_GET_STARTED.label}</Link>
      </div>
    </section>
  );
}
