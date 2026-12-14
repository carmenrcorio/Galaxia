import { pairsWithApprovedContent } from "./entries";

/** Approved pair pages only (not the /sign-pairs explorer). */
export function signPairSitemapPaths(): string[] {
  return pairsWithApprovedContent().map((pair) => `/sign-pairs/${pair}`);
}