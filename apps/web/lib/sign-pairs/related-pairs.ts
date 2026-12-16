import { ZODIAC_SIGNS, type ZodiacSign } from "@galaxia/core";
import { canonicalPairSlug, parsePairSlug, signIndex } from "./pair-slug";
import { pairPageHeadingFromSlug } from "./metadata";

export type RelatedPairLink = { href: string; label: string };

function neighbor(sign: ZodiacSign, delta: -1 | 1): ZodiacSign {
  const i = signIndex(sign);
  const next = (i + delta + ZODIAC_SIGNS.length) % ZODIAC_SIGNS.length;
  return ZODIAC_SIGNS[next]!;
}

/** Up to six related pair pages: each sign with itself and with its two wheel neighbors. */
export function relatedPairLinks(pairSlug: string): RelatedPairLink[] {
  const parsed = parsePairSlug(pairSlug);
  if (!parsed) return [];

  const { signA, signB, canonical } = parsed;
  const slugs = new Set<string>();

  slugs.add(canonicalPairSlug(signA, signA));
  slugs.add(canonicalPairSlug(signB, signB));
  for (const sign of [signA, signB] as const) {
    slugs.add(canonicalPairSlug(sign, neighbor(sign, -1)));
    slugs.add(canonicalPairSlug(sign, neighbor(sign, 1)));
  }
  slugs.delete(canonical);

  const slugSortKey = (slug: string): [number, number] => {
    const parsed = parsePairSlug(slug);
    if (!parsed) return [99, 99];
    return [signIndex(parsed.signA), signIndex(parsed.signB)];
  };

  const ordered = [...slugs].sort((a, b) => {
    const [aI, aJ] = slugSortKey(a);
    const [bI, bJ] = slugSortKey(b);
    if (aI !== bI) return aI - bI;
    return aJ - bJ;
  });

  return ordered.slice(0, 6).map((slug) => ({
    href: `/sign-pairs/${slug}`,
    label: pairPageHeadingFromSlug(slug),
  }));
}