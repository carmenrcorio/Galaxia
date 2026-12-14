export const SIGN_PAIR_TYPES = ["love", "friendship", "family", "work", "friction"] as const;

export type SignPairType = (typeof SIGN_PAIR_TYPES)[number];

export type SignPairEntry = {
  approved: boolean;
  looksLike: string;
  flows: string;
  catches: string;
  tryTonight: string;
};

/** Sparse map: only shipped keys appear; unapproved pairs have no row. */
export type SignPairEntryRecord = Record<string, SignPairEntry>;