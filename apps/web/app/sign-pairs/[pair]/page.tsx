import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { CosmicBackground } from "../../../components/cosmic-background";
import { MarketingNavShell } from "../../../components/marketing/marketing-nav-shell";
import { RelatedLinks } from "../../../components/marketing/related-links";
import { RevealObserver } from "../../../components/marketing/reveal-observer";
import { SectionPageIntro } from "../../../components/marketing/section-page-intro";
import { SiteFooter } from "../../../components/marketing/site-footer";
import { JsonLd } from "../../../components/seo/json-ld";
import { SignPairResultBlocks } from "../../../components/sign-pairs/sign-pair-result-blocks";
import { SignPairSunLayerNote } from "../../../components/sign-pairs/sign-pair-sun-layer-note";
import { buildSignPairArticleJsonLd } from "../../../lib/sign-pairs/article-json-ld";
import { approvedTypesForPairSlug, getStoredEntry, pairsWithApprovedContent } from "../../../lib/sign-pairs/entries";
import {
  pairPageDescriptionFromSlug,
  pairPageHeadingFromSlug,
  pairPageTitleFromSlug,
} from "../../../lib/sign-pairs/metadata";
import { parsePairSlug } from "../../../lib/sign-pairs/pair-slug";
import { relatedPairLinks } from "../../../lib/sign-pairs/related-pairs";
import { SIGN_PAIR_TYPES, type SignPairType } from "../../../lib/sign-pairs/types";
import { formatSignPairWhyLineForLede } from "../../../lib/sign-pairs/why-line";
import { SignPairReadingPanel } from "../sign-pair-reading-panel";

type Params = { pair: string };
type Search = { type?: string };

function parseInitialType(raw: string | undefined): SignPairType {
  const normalized = (raw ?? "love").toLowerCase();
  return (SIGN_PAIR_TYPES as readonly string[]).includes(normalized)
    ? (normalized as SignPairType)
    : "love";
}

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

export default async function SignPairPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Search>;
}) {
  const { pair } = await params;
  const { type: typeParam } = await searchParams;
  const parsed = parsePairSlug(pair);
  if (!parsed) notFound();
  if (pair !== parsed.canonical) {
    permanentRedirect(`/sign-pairs/${parsed.canonical}` as never);
  }

  if (approvedTypesForPairSlug(parsed.canonical).length === 0) notFound();

  const { signA, signB } = parsed;
  const heading = pairPageHeadingFromSlug(parsed.canonical);
  const lede = formatSignPairWhyLineForLede(signA, signB);
  const initialType = parseInitialType(typeParam);
  const related = relatedPairLinks(parsed.canonical);

  const panels = Object.fromEntries(
    SIGN_PAIR_TYPES.map((type) => {
      const entry = getStoredEntry(parsed.canonical, type);
      return [
        type,
        entry ? (
          <>
            <SignPairResultBlocks entry={entry} />
            <SignPairSunLayerNote />
          </>
        ) : (
          <p className="sign-pairs-pending">This reading is still being written.</p>
        ),
      ];
    })
  ) as Record<SignPairType, ReactNode>;

  return (
    <>
      <JsonLd data={buildSignPairArticleJsonLd(parsed.canonical)} />
      <CosmicBackground />
      <RevealObserver />
      <MarketingNavShell />
      <main className="marketing sign-pairs-page" style={{ position: "relative", zIndex: 2 }}>
        <SectionPageIntro
          title={heading}
          lede={lede}
          breadcrumbs={[
            { label: "Learn", href: "/learn" },
            { label: "Sign pairs", href: "/sign-pairs" },
            { label: heading },
          ]}
        />
        <div className="container">
          <Suspense fallback={<p className="sign-pairs-loading">Loading reading…</p>}>
            <SignPairReadingPanel
              mode="pair-page"
              signA={signA}
              signB={signB}
              initialType={initialType}
              panels={panels}
            />
          </Suspense>
          <RelatedLinks heading="Related pairs" links={related} bare />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}