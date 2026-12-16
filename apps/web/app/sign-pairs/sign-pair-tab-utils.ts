import type { ZodiacSign } from "@galaxia/core";
import type { SignPairType } from "../../lib/sign-pairs/types";

export function pickAnotherPairHref(signA: ZodiacSign, signB: ZodiacSign, type: SignPairType): string {
  const params = new URLSearchParams({
    a: signA.toLowerCase(),
    b: signB.toLowerCase(),
    type,
  });
  return `/sign-pairs?${params.toString()}`;
}

export function pairPageUrlForType(pathname: string, type: SignPairType): string {
  if (type === "love") return pathname;
  return `${pathname}?type=${encodeURIComponent(type)}`;
}