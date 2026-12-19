"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";
import type { ZodiacSign } from "@galaxia/core";
import { SignPairsCompareCallout } from "../../components/sign-pairs/sign-pairs-compare-callout";
import { SIGN_PAIR_TYPE_LABEL } from "../../lib/sign-pairs/labels";
import { SIGN_PAIR_TYPES, type SignPairType } from "../../lib/sign-pairs/types";
import { canonicalPairSlug, parsePairSlug } from "../../lib/sign-pairs/pair-slug";
import { signPairPageHref } from "./sign-pair-tab-utils";
import { signPairPanelId, signPairTabId } from "./sign-pair-tab-ids";

const TABLIST_ID = "sign-pair-type-tablist";

type ExplorerProps = {
  signA: ZodiacSign;
  signB: ZodiacSign;
  selectedType: SignPairType;
  onSelectType: (type: SignPairType) => void;
  panelKey: number;
  reducedMotion: boolean;
  whyLine?: ReactNode;
  children: ReactNode;
  pending?: boolean;
  showFullPageLink?: boolean;
};

export function SignPairReadingPanel({
  signA,
  signB,
  selectedType,
  onSelectType,
  panelKey,
  reducedMotion,
  whyLine,
  children,
  pending,
  showFullPageLink,
}: ExplorerProps) {
  const instancePrefix = useId().replace(/:/g, "");
  const listId = `${TABLIST_ID}-${instancePrefix}`;

  const onTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % SIGN_PAIR_TYPES.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + SIGN_PAIR_TYPES.length) % SIGN_PAIR_TYPES.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = SIGN_PAIR_TYPES.length - 1;
    else return;
    event.preventDefault();
    const type = SIGN_PAIR_TYPES[next]!;
    onSelectType(type);
    document.getElementById(signPairTabId(type))?.focus();
  };

  const slug = canonicalPairSlug(signA, signB);
  const ordered = parsePairSlug(slug)!;
  const fullPageHref = signPairPageHref(signA, signB, selectedType);

  return (
    <div className="sign-pairs-reading-panel">
      <div className="sign-pairs-type-tabs" role="tablist" aria-label="Relationship type" id={listId}>
        {SIGN_PAIR_TYPES.map((type, index) => {
          const selected = type === selectedType;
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
              onClick={() => onSelectType(type)}
              onKeyDown={(e) => onTabKeyDown(e, index)}
            >
              {SIGN_PAIR_TYPE_LABEL[type]}
            </button>
          );
        })}
      </div>

      <article
        className={`sign-pairs-result glass-card${!reducedMotion ? " sign-pairs-result--fade" : ""}`}
        key={panelKey}
      >
        <div
          role="tabpanel"
          id={signPairPanelId(selectedType)}
          aria-labelledby={signPairTabId(selectedType)}
          className="sign-pairs-tabpanel"
        >
          <h2 id="sign-pair-result-heading" className="sign-pairs-result-title">
            {signA} and {signB}: {SIGN_PAIR_TYPE_LABEL[selectedType]}
          </h2>
          {whyLine ? <p className="sign-pairs-why-line">{whyLine}</p> : null}
          {pending ? (
            <p className="sign-pairs-pending">This reading is still being written.</p>
          ) : (
            children
          )}
        </div>
      </article>

      <SignPairsCompareCallout />

      {showFullPageLink ? (
        <p className="sign-pair-inline-cta">
          <Link href={fullPageHref as never} className="pill-link">
            Read the full page for {ordered.signA} and {ordered.signB}
          </Link>
        </p>
      ) : null}
    </div>
  );
}