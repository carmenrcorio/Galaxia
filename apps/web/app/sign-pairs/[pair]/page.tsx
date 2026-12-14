import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { CosmicBackground } from "../../../components/cosmic-background";
import { MarketingNavShell } from "../../../components/marketing/marketing-nav-shell";
import { RevealObserver } from "../../../components/marketing/reveal-observer";
import { SiteFooter } from "../../../components/marketing/site-footer";
import { JsonLd } from "../../../components/seo/json-ld";
import { SignPairResultBlocks } from "../../../components/sign-pairs/sign-pair-result-blocks";
import { SignPairSunLayerNote } from "../../../components/sign-pairs/sign-pair-sun-layer-note";
import { SignPairsClosingCta } from "../../../components/sign-pairs/sign-pairs-closing-cta";
import { SignPairsInlineCta } from "../../../components/sign-pairs/sign-pairs-inline-cta";
import { buildSignPairArticleJsonLd } from "../../../lib/sign-pairs/article-json-ld";
import { approvedTypesForPairSlug, getStoredEntry, pairsWithApprovedContent } from "../../../lib/sign-pairs/entries";
import { SIGN_PAIR_TYPE_LABEL } from "../../../lib/sign-pairs/labels";
import { SIGN_PAIR_TYPES } from "../../../lib/sign-pairs/types";
import { pairPageDescriptionFromSlug, pairPageTitleFromSlug } from "../../../lib/sign-pairs/metadata";
import { parsePairSlug } from "../../../lib/sign-pairs/pair-slug";
import { buildSignPairWhyLine } from "../../../lib/sign-pairs/why-line";

type Params = { pair: string };

export function generateStaticParams(): Params[] {
  return pairsWithApprovedContent().map((pair) => ({ pair }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { pair } = await params;
  const parsed = parsePairSlug(pair);
  if (!parsed || approvedTypesForPairSlug(parsed.canonical).length === 0) {
    return {};
  }
  const canonicalPair = parsed.canonical;
  const title = pairPageTitleFromSlug(canonicalPair);
  const description = pairPageDescriptionFromSlug(canonicalPair);
  const path = `/sign-pairs/${canonicalPair}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      siteName: "Galaxia",
      type: "article",
      url: path,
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
      title,
      description,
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
}

export default async function SignPairPage({ params }: { params: Promise<Params> }) {
  const { pair } = await params;
  const parsed = parsePairSlug(pair);
  if (!parsed) notFound();
  if (pair !== parsed.canonical) {
    permanentRedirect(`/sign-pairs/${parsed.canonical}` as never);
  }

  if (approvedTypesForPairSlug(parsed.canonical).length === 0) notFound();

  const { signA, signB } = parsed;
  const whyLine = buildSignPairWhyLine(signA, signB);

  return (
    <>
      <JsonLd data={buildSignPairArticleJsonLd(parsed.canonical)} />
      <CosmicBackground />
      <RevealObserver />
      <MarketingNavShell />
      <main className="marketing sign-pairs-page container article-page" style={{ position: "relative", zIndex: 2 }}>
        <h1 className="auth-title article-title">{pairPageTitleFromSlug(parsed.canonical)}</h1>
        <p className="sign-pairs-why-line sign-pairs-why-line--page">{whyLine}</p>

        {SIGN_PAIR_TYPES.map((type) => {
          const entry = getStoredEntry(parsed.canonical, type);
          const label = SIGN_PAIR_TYPE_LABEL[type];
          return (
            <section key={type} className="sign-pairs-result glass-card sign-pairs-result--static" aria-labelledby={`sign-pair-section-${type}`}>
              <h2 id={`sign-pair-section-${type}`} className="sign-pairs-result-title">
                {signA} and {signB}: {label}
              </h2>
              {entry ? (
                <SignPairResultBlocks entry={entry} />
              ) : (
                <p className="sign-pairs-pending">This reading is still being written.</p>
              )}
            </section>
          );
        })}

        <SignPairsInlineCta />
        <SignPairSunLayerNote />
        <SignPairsClosingCta />
      </main>
      <SiteFooter />
    </>
  );
}