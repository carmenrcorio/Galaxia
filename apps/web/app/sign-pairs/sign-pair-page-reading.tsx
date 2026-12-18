import Link from "next/link";
import type { ReactNode } from "react";
import type { ZodiacSign } from "@galaxia/core";
import { SignPairsCompareCallout } from "../../components/sign-pairs/sign-pairs-compare-callout";
import { SIGN_PAIR_TYPE_LABEL } from "../../lib/sign-pairs/labels";
import { SIGN_PAIR_TYPES, type SignPairType } from "../../lib/sign-pairs/types";
import { SignPairTabController } from "./sign-pair-tab-controller";
import { pickAnotherPairHref } from "./sign-pair-tab-utils";
import { SIGN_PAIR_TABLIST_ID, signPairPanelId, signPairTabId } from "./sign-pair-tab-ids";

type SignPairPageReadingProps = {
  signA: ZodiacSign;
  signB: ZodiacSign;
  panels: Record<SignPairType, ReactNode>;
};

export function SignPairPageReading({ signA, signB, panels }: SignPairPageReadingProps) {
  return (
    <SignPairTabController signA={signA} signB={signB}>
      <div className="sign-pairs-reading-panel">
        <div
          className="sign-pairs-type-tabs"
          role="tablist"
          aria-label="Relationship type"
          id={SIGN_PAIR_TABLIST_ID}
        >
          {SIGN_PAIR_TYPES.map((type) => {
            const selected = type === "love";
            return (
              <button
                key={type}
                type="button"
                role="tab"
                id={signPairTabId(type)}
                aria-selected={selected}
                aria-controls={signPairPanelId(type)}
                tabIndex={selected ? 0 : -1}
                className={`sign-pairs-type-tab${selected ? " sign-pairs-type-tab--active" : ""}`}
              >
                {SIGN_PAIR_TYPE_LABEL[type]}
              </button>
            );
          })}
        </div>

        <article className="sign-pairs-result glass-card">
          <div className="sign-pairs-tabpanels">
            {SIGN_PAIR_TYPES.map((type) => (
              <div
                key={type}
                role="tabpanel"
                id={signPairPanelId(type)}
                aria-labelledby={signPairTabId(type)}
                className="sign-pairs-tabpanel"
                hidden={type !== "love" ? true : undefined}
              >
                {panels[type]}
              </div>
            ))}
          </div>
        </article>

        <SignPairsCompareCallout />

        <p className="sign-pairs-pick-another">
          <Link
            href={pickAnotherPairHref(signA, signB, "love") as never}
            className="pill-link"
            data-sign-pair-pick-another=""
            prefetch={false}
          >
            Pick another pair
          </Link>
        </p>
      </div>
    </SignPairTabController>
  );
}