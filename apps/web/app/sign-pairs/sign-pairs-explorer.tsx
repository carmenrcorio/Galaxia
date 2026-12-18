"use client";

import { ZODIAC_SIGNS, type ZodiacSign } from "@galaxia/core";
import { SIGN_GLYPH } from "@galaxia/core";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SignPairResultBlocks } from "../../components/sign-pairs/sign-pair-result-blocks";
import { SignPairSunLayerNote } from "../../components/sign-pairs/sign-pair-sun-layer-note";
import { trackSignPairSwap, trackSignPairView } from "../../lib/sign-pairs/analytics";
import { getApprovedEntry, parseSignPairQuery } from "../../lib/sign-pairs/entries";
import { SIGN_PAIR_TYPE_LABEL } from "../../lib/sign-pairs/labels";
import { signPairGlyphText } from "../../lib/sign-pairs/sign-pair-glyphs";
import { buildSignPairsPickerSearch, shouldStripTypeQueryParam } from "./sign-pair-tab-utils";
import { formatSignPairWhyLineForLede } from "../../lib/sign-pairs/why-line";
import type { SignPairType } from "../../lib/sign-pairs/types";
import { SignPairReadingPanel } from "./sign-pair-reading-panel";

type FocusSlot = "a" | "b";

function parsePickerParams(search: string) {
  const params = new URLSearchParams(search);
  return parseSignPairQuery(params.get("a"), params.get("b"), params.get("type"));
}

export function SignPairsExplorer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryKey = searchParams.toString();

  const selection = useMemo(() => {
    if (typeof window !== "undefined") {
      const fromWindow = parsePickerParams(window.location.search);
      const fromHook = parseSignPairQuery(
        searchParams.get("a"),
        searchParams.get("b"),
        searchParams.get("type")
      );
      const windowParams = new URLSearchParams(window.location.search);
      const windowType = windowParams.get("type");
      const hookType = searchParams.get("type");
      if (windowType && windowType !== hookType) {
        return fromWindow;
      }
      return fromHook;
    }
    return parseSignPairQuery(searchParams.get("a"), searchParams.get("b"), searchParams.get("type"));
  }, [queryKey, searchParams]);

  const { signA, signB, type: pairType } = selection;

  const [focusSlot, setFocusSlot] = useState<FocusSlot>("a");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [fadeKey, setFadeKey] = useState(0);
  const liveRef = useRef<HTMLDivElement>(null);
  const cleanedQueryKey = useRef<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (cleanedQueryKey.current === queryKey) return;
    const rawType = new URLSearchParams(window.location.search).get("type");
    if (!shouldStripTypeQueryParam(rawType)) return;
    cleanedQueryKey.current = queryKey;
    const next = `/sign-pairs${buildSignPairsPickerSearch(signA, signB, pairType)}`;
    window.history.replaceState(null, "", next);
  }, [queryKey, pairType, signA, signB]);

  const syncUrl = useCallback(
    (a: ZodiacSign, signBArg: ZodiacSign, type: SignPairType) => {
      const next = `/sign-pairs${buildSignPairsPickerSearch(a, signBArg, type)}`;
      if (typeof window !== "undefined") {
        const current = `${window.location.pathname}${window.location.search}`;
        if (current === next) return;
      }
      router.replace(next as never, { scroll: false });
    },
    [router]
  );

  const announceResult = useCallback((a: ZodiacSign, b: ZodiacSign, type: SignPairType, hasReading: boolean) => {
    const el = liveRef.current;
    if (!el) return;
    const label = SIGN_PAIR_TYPE_LABEL[type];
    el.textContent = hasReading
      ? `Updated: ${a} and ${b}, ${label}.`
      : `Updated: ${a} and ${b}, ${label}. This reading is still being written.`;
  }, []);

  const applySelection = useCallback(
    (a: ZodiacSign, b: ZodiacSign, type: SignPairType) => {
      if (!reducedMotion) setFadeKey((k) => k + 1);
      syncUrl(a, b, type);
      const entry = getApprovedEntry(a, b, type);
      announceResult(a, b, type, Boolean(entry));
      trackSignPairView(a, b, type);
    },
    [announceResult, reducedMotion, syncUrl]
  );

  useEffect(() => {
    const entry = getApprovedEntry(signA, signB, pairType);
    announceResult(signA, signB, pairType, Boolean(entry));
    trackSignPairView(signA, signB, pairType);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial mount announce + view
  }, []);

  const entry = useMemo(
    () => getApprovedEntry(signA, signB, pairType),
    [signA, signB, pairType]
  );

  const whyLine = useMemo(() => formatSignPairWhyLineForLede(signA, signB), [signA, signB]);

  const pickSign = (sign: ZodiacSign) => {
    if (focusSlot === "a") {
      applySelection(sign, signB, pairType);
      setFocusSlot("b");
    } else {
      applySelection(signA, sign, pairType);
      setFocusSlot("a");
    }
  };

  const onSignKeyDown = (event: React.KeyboardEvent, index: number) => {
    const cols = 4;
    let next = index;
    if (event.key === "ArrowRight") next = Math.min(index + 1, ZODIAC_SIGNS.length - 1);
    else if (event.key === "ArrowLeft") next = Math.max(index - 1, 0);
    else if (event.key === "ArrowDown") next = Math.min(index + cols, ZODIAC_SIGNS.length - 1);
    else if (event.key === "ArrowUp") next = Math.max(index - cols, 0);
    else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pickSign(ZODIAC_SIGNS[index]!);
      return;
    } else return;
    event.preventDefault();
    const btn = document.getElementById(`sign-pair-sign-${index}`);
    btn?.focus();
  };

  const swapSigns = () => {
    trackSignPairSwap();
    applySelection(signB, signA, pairType);
  };

  return (
    <div className="sign-pairs-explorer">
      <div className="sign-pairs-picker-row">
        <div className="sign-pairs-slot">
          <p className="sign-pairs-slot-label" id="sign-pair-slot-a-label">
            First sign
          </p>
          <button
            type="button"
            className={`sign-pairs-slot-button${focusSlot === "a" ? " sign-pairs-slot-button--focus" : ""}`}
            onClick={() => setFocusSlot("a")}
            aria-label={`First sign: ${signA}`}
          >
            <span className="sign-pairs-slot-glyph" aria-hidden="true">
              {signPairGlyphText(SIGN_GLYPH[signA])}
            </span>
            <span className="sign-pairs-slot-name">{signA}</span>
          </button>
        </div>

        <button type="button" className="sign-pairs-swap" onClick={swapSigns}>
          Swap
        </button>

        <div className="sign-pairs-slot">
          <p className="sign-pairs-slot-label" id="sign-pair-slot-b-label">
            Second sign
          </p>
          <button
            type="button"
            className={`sign-pairs-slot-button${focusSlot === "b" ? " sign-pairs-slot-button--focus" : ""}`}
            onClick={() => setFocusSlot("b")}
            aria-label={`Second sign: ${signB}`}
          >
            <span className="sign-pairs-slot-glyph" aria-hidden="true">
              {signPairGlyphText(SIGN_GLYPH[signB])}
            </span>
            <span className="sign-pairs-slot-name">{signB}</span>
          </button>
        </div>
      </div>

      <div
        className="sign-pairs-sign-grid"
        role="group"
        aria-label={`Choose ${focusSlot === "a" ? "first" : "second"} sign`}
      >
        {ZODIAC_SIGNS.map((sign, index) => {
          const selectedInA = sign === signA;
          const selectedInB = sign === signB;
          const pressed = focusSlot === "a" ? selectedInA : selectedInB;
          return (
            <button
              key={sign}
              type="button"
              id={`sign-pair-sign-${index}`}
              className={`sign-pairs-sign-button${pressed ? " sign-pairs-sign-button--pressed" : ""}`}
              aria-pressed={pressed}
              aria-label={sign}
              onClick={() => pickSign(sign)}
              onKeyDown={(e) => onSignKeyDown(e, index)}
            >
              <span className="sign-pairs-slot-glyph" aria-hidden="true">
                {signPairGlyphText(SIGN_GLYPH[sign])}
              </span>
            </button>
          );
        })}
      </div>

      <div ref={liveRef} className="visually-hidden" aria-live="polite" aria-atomic="true" />

      <SignPairReadingPanel
        signA={signA}
        signB={signB}
        selectedType={pairType}
        onSelectType={(type) => applySelection(signA, signB, type)}
        panelKey={fadeKey}
        reducedMotion={reducedMotion}
        whyLine={whyLine}
        pending={!entry}
        showFullPageLink
      >
        {entry ? (
          <>
            <SignPairResultBlocks entry={entry} />
            <SignPairSunLayerNote />
          </>
        ) : null}
      </SignPairReadingPanel>
    </div>
  );
}