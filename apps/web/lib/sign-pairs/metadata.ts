import { parsePairSlug } from "./pair-slug";
import { approvedTypesForPairSlug } from "./entries";
import { SIGN_PAIR_TYPE_LABEL } from "./labels";
import type { SignPairType } from "./types";

function titleCaseSign(slugPart: string): string {
  return slugPart.charAt(0).toUpperCase() + slugPart.slice(1);
}

/** Short on-page heading: sign names only (metadata title and JSON-LD stay long-form). */
export function pairPageHeadingFromSlug(pairSlug: string): string {
  const parsed = parsePairSlug(pairSlug);
  if (!parsed) return "Sign pairs";
  return `${parsed.signA} and ${parsed.signB}`;
}

export function pairPageTitleFromSlug(pairSlug: string): string {
  const parsed = parsePairSlug(pairSlug);
  if (!parsed) return "Sign pairs";
  const types = approvedTypesForPairSlug(pairSlug);
  const typeList = formatTypeList(types);
  return `${parsed.signA} and ${parsed.signB}${typeList ? `: ${typeList}` : ""}`;
}

function formatTypeList(types: SignPairType[]): string {
  if (types.length === 0) return "";
  const labels = types.map((t) => SIGN_PAIR_TYPE_LABEL[t]);
  if (labels.length === 1) return labels[0]!;
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

export function pairPageDescriptionFromSlug(pairSlug: string): string {
  const parsed = parsePairSlug(pairSlug);
  if (!parsed) {
    return "Sun sign pair readings for love, friendship, family, work and friction.";
  }
  return `How ${parsed.signA} and ${parsed.signB} tend to show up together across love, friendship, family, work and friction. Sun signs are one layer of a birth chart.`;
}

export function pairSlugToDisplayNames(pairSlug: string): { first: string; second: string } | null {
  const parts = pairSlug.split("-");
  if (parts.length !== 2) return null;
  return { first: titleCaseSign(parts[0]!), second: titleCaseSign(parts[1]!) };
}