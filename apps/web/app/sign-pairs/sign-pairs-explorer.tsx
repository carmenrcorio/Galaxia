"use client";

import { ZODIAC_SIGNS, type ZodiacSign } from "@galaxia/core";
import { SIGN_GLYPH } from "@galaxia/core";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SignPairResultBlocks } from "../../components/sign-pairs/sign-pair-result-blocks";
import { SignPairSunLayerNote } from "../../components/sign-pairs/sign-pair-sun-layer-note";
import { SignPairsClosingCta } from "../../components/sign-pairs/sign-pairs-closing-cta";
import { SignPairsInlineCta } from "../../components/sign-pairs/sign-pairs-inline-cta";
import { trackSignPairSwap, trackSignPairView } from "../../lib/sign-pairs/analytics";
import { getApprovedEntry, parseSignPairQuery } from "../../lib/sign-pairs/entries";
import { SIGN_PAIR_TYPE_LABEL } from "../../lib/sign-pairs/labels";
import { buildSignPairWhyLine } from "../../lib/sign-pairs/why-line";
import { SIGN_PAIR_TYPES, type SignPairType } from "../../lib/sign-pairs/types";

type FocusSlot = "a" | "b";

function queryString(signA: ZodiacSign, signB: ZodiacSign, type: SignPairType): string {
  const params = new URLSearchParams({
    a: signA.toLowerCase(),
    b: signB.toLowerCase(),
    type,
  });
  return `?${params.toString()}`;
}

export function SignPairsExplorer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initial = parseSignPairQuery(
    searchParams.get("a"),
    searchParams.get("b"),
    searchParams.get("type")
  );

  const [signA, setSignA] = useState<ZodiacSign>(initial.signA);
  const [signB, setSignB] = useState<ZodiacSign>(initial.signB);
  const [pairType, setPairType] = useState<SignPairType>(initial.type);
  const [focusSlot, setFocusSlot] = useState<FocusSlot>("a");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [fadeKey, setFadeKey] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const parsed = parseSignPairQuery(
      searchParams.get("a"),
      searchParams.get("b"),
      searchParams.get("type")
    );
    setSignA(parsed.signA);
    setSignB(parsed.signB);
    setPairType(parsed.type);
  }, [searchParams]);

  const syncUrl = useCallback(
    (a: ZodiacSign, b: ZodiacSign, type: SignPairType) => {
      router.replace(`/sign-pairs${queryString(a, b, type)}` as never, { scroll: false });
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

  const scheduleViewTrack = useCallback((a: ZodiacSign, b: ZodiacSign, type: SignPairType) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      trackSignPairView(a, b, type);
    }, 400);
  }, []);

  const applySelection = useCallback(
    (a: ZodiacSign, b: ZodiacSign, type: SignPairType) => {
      setSignA(a);
      setSignB(b);
      setPairType(type);
      if (!reducedMotion) setFadeKey((k) => k + 1);
      syncUrl(a, b, type);
      const entry = getApprovedEntry(a, b, type);
      announceResult(a, b, type, Boolean(entry));
      scheduleViewTrack(a, b, type);
    },
    [announceResult, reducedMotion, scheduleViewTrack, syncUrl]
  );

  useEffect(() => {
    const entry = getApprovedEntry(signA, signB, pairType);
    announceResult(signA, signB, pairType, Boolean(entry));
    scheduleViewTrack(signA, signB, pairType);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- initial mount announce + view
  }, []);

  const entry = useMemo(
    () => getApprovedEntry(signA, signB, pairType),
    [signA, signB, pairType]
  );

  const whyLine = useMemo(() => buildSignPairWhyLine(signA, signB), [signA, signB]);
  const typeLabel = SIGN_PAIR_TYPE_LABEL[pairType];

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
    const btn = document.getElementById(`sign-pair-sign-${next}`);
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
            aria-labelledby="sign-pair-slot-a-label"
          >
            <span className="sign-pairs-slot-glyph" aria-hidden="true">
              {SIGN_GLYPH[signA]}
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
            aria-labelledby="sign-pair-slot-b-label"
          >
            <span className="sign-pairs-slot-glyph" aria-hidden="true">
              {SIGN_GLYPH[signB]}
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
              <span aria-hidden="true">{SIGN_GLYPH[sign]}</span>
            </button>
          );
        })}
      </div>

      <div className="sign-pairs-type-tabs" role="tablist" aria-label="Relationship type">
        {SIGN_PAIR_TYPES.map((type) => {
          const selected = type === pairType;
          return (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`sign-pairs-type-tab${selected ? " sign-pairs-type-tab--active" : ""}`}
              onClick={() => applySelection(signA, signB, type)}
            >
              {SIGN_PAIR_TYPE_LABEL[type]}
            </button>
          );
        })}
      </div>

      <div ref={liveRef} className="visually-hidden" aria-live="polite" aria-atomic="true" />

      <article
        key={fadeKey}
        className={`sign-pairs-result glass-card${reducedMotion ? "" : " sign-pairs-result--fade"}`}
        aria-labelledby="sign-pair-result-heading"
      >
        <h2 id="sign-pair-result-heading" className="sign-pairs-result-title">
          {signA} and {signB}: {typeLabel}
        </h2>
        <p className="sign-pairs-why-line">{whyLine}</p>
        {entry ? (
          <SignPairResultBlocks entry={entry} />
        ) : (
          <p className="sign-pairs-pending">This reading is still being written.</p>
        )}
        <SignPairsInlineCta />
        <SignPairSunLayerNote />
      </article>

      <SignPairsClosingCta />
    </div>
  );
}