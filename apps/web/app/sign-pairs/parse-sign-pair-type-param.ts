import { SIGN_PAIR_TYPES, type SignPairType } from "../../lib/sign-pairs/types";

export function parseSignPairTypeParam(raw: string | null | undefined): SignPairType {
  const normalized = (raw ?? "love").toLowerCase();
  return (SIGN_PAIR_TYPES as readonly string[]).includes(normalized)
    ? (normalized as SignPairType)
    : "love";
}