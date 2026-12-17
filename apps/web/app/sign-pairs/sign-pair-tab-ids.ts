import type { SignPairType } from "../../lib/sign-pairs/types";

export const SIGN_PAIR_TABLIST_ID = "sign-pair-type-tablist";

export function signPairPanelId(type: SignPairType): string {
  return `sign-pair-panel-${type}`;
}

export function signPairTabId(type: SignPairType): string {
  return `sign-pair-tab-${type}`;
}