"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { ZodiacSign } from "@galaxia/core";
import { SignPairsClosingCta } from "../../components/sign-pairs/sign-pairs-closing-cta";
import { SIGN_PAIR_TYPE_LABEL } from "../../lib/sign-pairs/labels";
import { SIGN_PAIR_TYPES, type SignPairType } from "../../lib/sign-pairs/types";

const TABLIST_ID = "sign-pair-type-tablist";

function parseTypeParam(raw: string | null): SignPairType {
  const normalized = (raw ?? "love").toLowerCase();
  return (SIGN_PAIR_TYPES as readonly string[]).includes(normalized)
    ? (normalized as SignPairType)
    : "love";
}

function panelId(type: SignPairType): string {
  return `sign-pair-panel-${type}`;
}

function tabId(type: SignPairType): string {
  return `sign-pair-tab-${type}`;
}

function pickAnotherHref(signA: ZodiacSign, signB: ZodiacSign, type: SignPairType): string {
  const params = new URLSearchParams({
    a: signA.toLowerCase(),
    b: signB.toLowerCase(),
    type,
  });
  return `/sign-pairs?${params.toString()}`;
}

type ExplorerProps = {
  mode: "explorer";
  signA: ZodiacSign;
  signB: ZodiacSign;
  selectedType: SignPairType;
  onSelectType: (type: SignPairType) => void;
  panelKey: number;
  reducedMotion: boolean;
  whyLine?: ReactNode;
  children: ReactNode;
  pending?: boolean;
};

type PairPageProps = {
  mode: "pair-page";
  signA: ZodiacSign;
  signB: ZodiacSign;
  initialType: SignPairType;
  panels: Record<SignPairType, ReactNode>;
};

export type SignPairReadingPanelProps = ExplorerProps | PairPageProps;

export function SignPairReadingPanel(props: SignPairReadingPanelProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const instancePrefix = useId().replace(/:/g, "");
  const listId = `${TABLIST_ID}-${instancePrefix}`;

  const urlType =
    props.mode === "pair-page"
      ? parseTypeParam(searchParams.get("type"))
      : props.selectedType;

  const [activeType, setActiveType] = useState<SignPairType>(
    props.mode === "pair-page" ? props.initialType : props.selectedType
  );

  useEffect(() => {
    if (props.mode === "explorer") {
      setActiveType(props.selectedType);
      return;
    }
    setActiveType(parseTypeParam(searchParams.get("type")));
  }, [props, searchParams]);

  const syncPairPageType = useCallback(
    (type: SignPairType) => {
      if (props.mode !== "pair-page") return;
      setActiveType(type);
      const params = new URLSearchParams(searchParams.toString());
      params.set("type", type);
      const qs = params.toString();
      router.replace(`${pathname}${qs ? `?${qs}` : ""}` as never, { scroll: false });
    },
    [pathname, props.mode, router, searchParams]
  );

  const onTabSelect = (type: SignPairType) => {
    if (props.mode === "explorer") {
      props.onSelectType(type);
      return;
    }
    syncPairPageType(type);
  };

  const onTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % SIGN_PAIR_TYPES.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + SIGN_PAIR_TYPES.length) % SIGN_PAIR_TYPES.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = SIGN_PAIR_TYPES.length - 1;
    else return;
    event.preventDefault();
    const type = SIGN_PAIR_TYPES[next]!;
    onTabSelect(type);
    document.getElementById(tabId(type))?.focus();
  };

  const tabpanelsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (props.mode !== "pair-page") return;
    const root = tabpanelsRef.current;
    if (!root) return;
    for (const type of SIGN_PAIR_TYPES) {
      const el = root.querySelector<HTMLElement>(`#${panelId(type)}`);
      if (!el) continue;
      if (type === activeType) el.removeAttribute("hidden");
      else el.setAttribute("hidden", "");
    }
  }, [activeType, props.mode]);

  const { signA, signB } = props;
  const pickHref = pickAnotherHref(signA, signB, activeType);

  return (
    <div className="sign-pairs-reading-panel">
      <div className="sign-pairs-type-tabs" role="tablist" aria-label="Relationship type" id={listId}>
        {SIGN_PAIR_TYPES.map((type, index) => {
          const selected = type === activeType;
          return (
            <button
              key={type}
              type="button"
              role="tab"
              id={tabId(type)}
              aria-selected={selected}
              aria-controls={panelId(type)}
              tabIndex={selected ? 0 : -1}
              className={`sign-pairs-type-tab${selected ? " sign-pairs-type-tab--active" : ""}`}
              onClick={() => onTabSelect(type)}
              onKeyDown={(e) => onTabKeyDown(e, index)}
            >
              {SIGN_PAIR_TYPE_LABEL[type]}
            </button>
          );
        })}
      </div>

      <article
        className={`sign-pairs-result glass-card${
          props.mode === "explorer" && !props.reducedMotion ? " sign-pairs-result--fade" : ""
        }`}
        key={props.mode === "explorer" ? props.panelKey : undefined}
      >
        {props.mode === "explorer" ? (
          <div
            role="tabpanel"
            id={panelId(activeType)}
            aria-labelledby={tabId(activeType)}
            className="sign-pairs-tabpanel"
          >
            <h2 id="sign-pair-result-heading" className="sign-pairs-result-title">
              {signA} and {signB}: {SIGN_PAIR_TYPE_LABEL[activeType]}
            </h2>
            {props.whyLine ? <p className="sign-pairs-why-line">{props.whyLine}</p> : null}
            {props.pending ? (
              <p className="sign-pairs-pending">This reading is still being written.</p>
            ) : (
              props.children
            )}
          </div>
        ) : (
          <div ref={tabpanelsRef} className="sign-pairs-tabpanels">
            {SIGN_PAIR_TYPES.map((type) => (
              <div
                key={type}
                role="tabpanel"
                id={panelId(type)}
                aria-labelledby={tabId(type)}
                className="sign-pairs-tabpanel"
                hidden={type !== props.initialType}
              >
                {props.panels[type]}
              </div>
            ))}
          </div>
        )}
      </article>

      {props.mode === "pair-page" ? (
        <p className="sign-pairs-pick-another">
          <Link href={pickHref as never} className="pill-link">
            Pick another pair
          </Link>
        </p>
      ) : null}

      <SignPairsClosingCta />
    </div>
  );
}