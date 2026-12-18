import type { ZodiacSign } from "@galaxia/core";
import { SIGN_PAIR_TYPES, type SignPairType } from "../../lib/sign-pairs/types";
import { canonicalPairSlug } from "../../lib/sign-pairs/pair-slug";

export function buildSignPairsPickerSearch(signA: ZodiacSign, signB: ZodiacSign, type: SignPairType): string {
  const params = new URLSearchParams({
    a: signA.toLowerCase(),
    b: signB.toLowerCase(),
  });
  if (type !== "love") {
    params.set("type", type);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function pickAnotherPairHref(signA: ZodiacSign, signB: ZodiacSign, type: SignPairType): string {
  return `/sign-pairs${buildSignPairsPickerSearch(signA, signB, type)}`;
}

export function signPairPageHref(signA: ZodiacSign, signB: ZodiacSign, type: SignPairType): string {
  const slug = canonicalPairSlug(signA, signB);
  const base = `/sign-pairs/${slug}`;
  if (type === "love") return base;
  return `${base}?type=${encodeURIComponent(type)}`;
}

/** True when the URL should drop an explicit type query (invalid or redundant love). */
export function shouldStripTypeQueryParam(rawType: string | null): boolean {
  if (rawType === null) return false;
  const normalized = rawType.toLowerCase();
  if (normalized === "love") return true;
  return !(SIGN_PAIR_TYPES as readonly string[]).includes(normalized);
}

export function pairPageUrlForType(pathname: string, type: SignPairType): string {
  if (type === "love") return pathname;
  return `${pathname}?type=${encodeURIComponent(type)}`;
}