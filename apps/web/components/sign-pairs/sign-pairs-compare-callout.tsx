import Link from "next/link";

const CALLOUT_HEADING = "See it in your own charts";
const CALLOUT_BODY =
  "Sun signs are only the starting point. Enter two birth dates and see how the full charts meet.";
const CALLOUT_BUTTON = "Compare two charts free";
const CALLOUT_HREF = "/chart/compare";

export function SignPairsCompareCallout() {
  return (
    <section
      className="sign-pairs-compare-callout glass-card"
      aria-labelledby="sign-pairs-compare-callout-heading"
      data-sign-pairs-compare-callout=""
    >
      <h2 id="sign-pairs-compare-callout-heading" className="sign-pairs-compare-callout-title">
        {CALLOUT_HEADING}
      </h2>
      <p className="sign-pairs-compare-callout-body">{CALLOUT_BODY}</p>
      <Link href={CALLOUT_HREF as never} className="btn-primary sign-pairs-compare-callout-button">
        {CALLOUT_BUTTON}
      </Link>
    </section>
  );
}

export const SIGN_PAIRS_COMPARE_CALLOUT_COPY = {
  heading: CALLOUT_HEADING,
  body: CALLOUT_BODY,
  button: CALLOUT_BUTTON,
  href: CALLOUT_HREF,
} as const;