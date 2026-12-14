import { ZODIAC_SIGNS, normalizeZodiacSign, type ZodiacSign } from "@galaxia/core";
import type { SignPairType } from "./types";

const INDEX_BY_SIGN = new Map<ZodiacSign, number>(ZODIAC_SIGNS.map((sign, i) => [sign, i]));

export function signIndex(sign: ZodiacSign): number {
  return INDEX_BY_SIGN.get(sign) ?? -1;
}

/** Unordered pair slug in zodiac order, e.g. virgo-capricorn. */
export function canonicalPairSlug(signA: ZodiacSign, signB: ZodiacSign): string {
  const i = signIndex(signA);
  const j = signIndex(signB);
  const [first, second] = i <= j ? [signA, signB] : [signB, signA];
  return `${first.toLowerCase()}-${second.toLowerCase()}`;
}

export function parsePairSlug(slug: string): { signA: ZodiacSign; signB: ZodiacSign; canonical: string } | null {
  const parts = slug.trim().toLowerCase().split("-");
  if (parts.length !== 2) return null;
  const rawA = normalizeZodiacSign(parts[0]!);
  const rawB = normalizeZodiacSign(parts[1]!);
  if (!rawA || !rawB) return null;
  const canonical = canonicalPairSlug(rawA, rawB);
  const ordered =
    signIndex(rawA) <= signIndex(rawB)
      ? { signA: rawA, signB: rawB }
      : { signA: rawB, signB: rawA };
  return { ...ordered, canonical };
}

export function entryKey(pairSlug: string, type: SignPairType): string {
  return `${pairSlug}:${type}`;
}

export function allCanonicalPairSlugs(): string[] {
  const slugs: string[] = [];
  for (let i = 0; i < ZODIAC_SIGNS.length; i++) {
    for (let j = i; j < ZODIAC_SIGNS.length; j++) {
      slugs.push(canonicalPairSlug(ZODIAC_SIGNS[i]!, ZODIAC_SIGNS[j]!));
    }
  }
  return slugs;
}