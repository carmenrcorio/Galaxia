import { SIGN_PAIR_ENTRIES } from "../../content/sign-pairs/entries";
import type { SignPairEntry, SignPairType } from "./types";
import { canonicalPairSlug, entryKey, parsePairSlug } from "./pair-slug";
import { normalizeZodiacSign, type ZodiacSign } from "@galaxia/core";

export function getStoredEntry(pairSlug: string, type: SignPairType): SignPairEntry | null {
  const row = SIGN_PAIR_ENTRIES[entryKey(pairSlug, type)];
  if (!row?.approved) return null;
  return row;
}

export function getApprovedEntry(signA: ZodiacSign, signB: ZodiacSign, type: SignPairType): SignPairEntry | null {
  const slug = canonicalPairSlug(signA, signB);
  return getStoredEntry(slug, type);
}

export function approvedTypesForPairSlug(pairSlug: string): SignPairType[] {
  const types: SignPairType[] = [];
  for (const type of ["love", "friendship", "family", "work", "friction"] as const) {
    if (getStoredEntry(pairSlug, type)) types.push(type);
  }
  return types;
}

export function pairsWithApprovedContent(): string[] {
  const seen = new Set<string>();
  for (const key of Object.keys(SIGN_PAIR_ENTRIES)) {
    const row = SIGN_PAIR_ENTRIES[key];
    if (!row?.approved) continue;
    const pair = key.split(":")[0];
    if (pair) seen.add(pair);
  }
  return [...seen].sort();
}

export function parseSignPairQuery(
  a: string | null | undefined,
  b: string | null | undefined,
  type: string | null | undefined
): {
  signA: ZodiacSign;
  signB: ZodiacSign;
  type: SignPairType;
} {
  const defaultA = normalizeZodiacSign("capricorn")!;
  const defaultB = normalizeZodiacSign("virgo")!;
  const signA = normalizeZodiacSign(a ?? "") ?? defaultA;
  const signB = normalizeZodiacSign(b ?? "") ?? defaultB;
  const normalizedType = (type ?? "love").toLowerCase();
  const pairType = (
    ["love", "friendship", "family", "work", "friction"] as const
  ).includes(normalizedType as SignPairType)
    ? (normalizedType as SignPairType)
    : "love";
  return { signA, signB, type: pairType };
}

export function isValidPairRouteSlug(slug: string): boolean {
  return parsePairSlug(slug) !== null;
}