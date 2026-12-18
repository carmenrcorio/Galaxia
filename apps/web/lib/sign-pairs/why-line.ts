import { getSignMetadata, type Sign } from "@galaxia/astro";
import { elementOfSign, type ZodiacSign } from "@galaxia/core";
import { signIndex } from "./pair-slug";

const ELEMENT_LABEL: Record<string, string> = {
  fire: "Fire",
  earth: "Earth",
  air: "Air",
  water: "Water",
};

const MODALITY_LABEL: Record<string, string> = {
  cardinal: "Cardinal",
  fixed: "Fixed",
  mutable: "Mutable",
};

type SignDistance =
  | { apart: 0; aspectLabel: "a conjunction" }
  | { apart: 1; aspectLabel: null }
  | { apart: 2; aspectLabel: "a sextile" }
  | { apart: 3; aspectLabel: "a square" }
  | { apart: 4; aspectLabel: "a trine" }
  | { apart: 5; aspectLabel: "a quincunx" }
  | { apart: 6; aspectLabel: "an opposition" };

export function signDistance(signA: ZodiacSign, signB: ZodiacSign): SignDistance {
  const raw = Math.abs(signIndex(signA) - signIndex(signB));
  const apart = Math.min(raw, 12 - raw);
  switch (apart) {
    case 0:
      return { apart: 0, aspectLabel: "a conjunction" };
    case 1:
      return { apart: 1, aspectLabel: null };
    case 2:
      return { apart: 2, aspectLabel: "a sextile" };
    case 3:
      return { apart: 3, aspectLabel: "a square" };
    case 4:
      return { apart: 4, aspectLabel: "a trine" };
    case 5:
      return { apart: 5, aspectLabel: "a quincunx" };
    case 6:
      return { apart: 6, aspectLabel: "an opposition" };
    default:
      throw new Error(`Unexpected sign distance ${apart} for ${signA} and ${signB}`);
  }
}

function elementPhrase(signA: ZodiacSign, signB: ZodiacSign): string {
  const elA = ELEMENT_LABEL[elementOfSign(signA)]!;
  const elB = ELEMENT_LABEL[elementOfSign(signB)]!;
  if (elA === elB) return `both ${elA}`;
  return `${elA} with ${elB}`;
}

function modalityPhrase(signA: ZodiacSign, signB: ZodiacSign): string {
  const modA = MODALITY_LABEL[getSignMetadata(signA as Sign).modality]!;
  const modB = MODALITY_LABEL[getSignMetadata(signB as Sign).modality]!;
  if (modA === modB) return `both ${modA}`;
  return `${modA} with ${modB}`;
}

/**
 * Factual line from sign metadata and zodiac distance only. No interpretation.
 */
export function buildSignPairWhyLine(signA: ZodiacSign, signB: ZodiacSign): string {
  const { apart, aspectLabel } = signDistance(signA, signB);
  const elements = elementPhrase(signA, signB);
  const modalities = modalityPhrase(signA, signB);
  if (apart === 0) {
    return `${signA} and ${signB}: ${elements}, ${modalities}, same sign (${aspectLabel}).`;
  }
  if (apart === 1) {
    return `${signA} and ${signB}: ${elements}, ${modalities}, 1 sign apart.`;
  }
  return `${signA} and ${signB}: ${elements}, ${modalities}, ${apart} signs apart (${aspectLabel}).`;
}

function capitalizeFirstCharacter(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Display-only: drop the leading "SignA and SignB: " prefix for page ledes. */
export function formatSignPairWhyLineForLede(signA: ZodiacSign, signB: ZodiacSign): string {
  const full = buildSignPairWhyLine(signA, signB);
  const prefix = `${signA} and ${signB}: `;
  const body = full.startsWith(prefix) ? full.slice(prefix.length) : full;
  return capitalizeFirstCharacter(body);
}