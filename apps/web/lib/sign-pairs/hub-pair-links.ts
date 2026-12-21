import { pairsWithApprovedContent } from "./entries";
import { pairPageHeadingFromSlug } from "./metadata";
import type { RelatedPairLink } from "./related-pairs";

/** Every canonical pair page linked from the /sign-pairs hub (crawler + users). */
export function signPairHubIndexLinks(): RelatedPairLink[] {
  return pairsWithApprovedContent().map((slug) => ({
    href: `/sign-pairs/${slug}`,
    label: pairPageHeadingFromSlug(slug),
  }));
}