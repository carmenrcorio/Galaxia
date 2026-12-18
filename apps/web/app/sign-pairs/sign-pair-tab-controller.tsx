"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import type { ZodiacSign } from "@galaxia/core";
import { SIGN_PAIR_TYPES, type SignPairType } from "../../lib/sign-pairs/types";
import { parseSignPairTypeParam } from "./parse-sign-pair-type-param";
import { signPairPanelId, signPairTabId } from "./sign-pair-tab-ids";
import { pairPageUrlForType, pickAnotherPairHref, shouldStripTypeQueryParam } from "./sign-pair-tab-utils";

export const SIGN_PAIR_PICK_ANOTHER_SELECTOR = "[data-sign-pair-pick-another]";

export { pairPageUrlForType, pickAnotherPairHref } from "./sign-pair-tab-utils";

function readTypeFromSearch(search: string): SignPairType {
  return parseSignPairTypeParam(new URLSearchParams(search).get("type"));
}

export function applySignPairTabSelection(root: HTMLElement, type: SignPairType): void {
  for (const t of SIGN_PAIR_TYPES) {
    const tab = root.querySelector<HTMLElement>(`#${CSS.escape(signPairTabId(t))}`);
    const panel = root.querySelector<HTMLElement>(`#${CSS.escape(signPairPanelId(t))}`);
    const selected = t === type;
    if (tab) {
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
      tab.classList.toggle("sign-pairs-type-tab--active", selected);
    }
    if (panel) {
      if (selected) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    }
  }
}

type SignPairTabControllerProps = {
  signA: ZodiacSign;
  signB: ZodiacSign;
  children: ReactNode;
};

export function SignPairTabController({ signA, signB, children }: SignPairTabControllerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const updatePickLink = (type: SignPairType) => {
      const pickLink = root.querySelector<HTMLAnchorElement>(SIGN_PAIR_PICK_ANOTHER_SELECTOR);
      if (pickLink) {
        pickLink.setAttribute("href", pickAnotherPairHref(signA, signB, type));
      }
    };

    const selectType = (type: SignPairType, syncUrl: boolean) => {
      applySignPairTabSelection(root, type);
      updatePickLink(type);
      if (syncUrl) {
        window.history.replaceState(null, "", pairPageUrlForType(window.location.pathname, type));
      }
    };

    const initialType = readTypeFromSearch(window.location.search);
    selectType(initialType, false);

    const rawType = new URLSearchParams(window.location.search).get("type");
    if (shouldStripTypeQueryParam(rawType)) {
      window.history.replaceState(null, "", pairPageUrlForType(window.location.pathname, initialType));
    }

    const onPopState = () => {
      selectType(readTypeFromSearch(window.location.search), false);
    };
    window.addEventListener("popstate", onPopState);

    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const pickAnother = target.closest<HTMLAnchorElement>(SIGN_PAIR_PICK_ANOTHER_SELECTOR);
      if (pickAnother) {
        event.preventDefault();
        const href = pickAnother.getAttribute("href");
        if (href) {
          router.push(href as never);
        }
        return;
      }

      const tab = target.closest('[role="tab"]');
      if (!tab || !root.contains(tab)) return;
      const type = SIGN_PAIR_TYPES.find((t) => tab.id === signPairTabId(t));
      if (!type) return;
      event.preventDefault();
      selectType(type, true);
    };
    root.addEventListener("click", onClick);

    const tablist = root.querySelector('[role="tablist"]');
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || target.getAttribute("role") !== "tab") return;
      if (!root.contains(target)) return;
      const index = SIGN_PAIR_TYPES.findIndex((t) => target.id === signPairTabId(t));
      if (index < 0) return;

      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % SIGN_PAIR_TYPES.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + SIGN_PAIR_TYPES.length) % SIGN_PAIR_TYPES.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = SIGN_PAIR_TYPES.length - 1;
      else return;

      event.preventDefault();
      const type = SIGN_PAIR_TYPES[next]!;
      selectType(type, true);
      document.getElementById(signPairTabId(type))?.focus();
    };
    tablist?.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("popstate", onPopState);
      root.removeEventListener("click", onClick);
      tablist?.removeEventListener("keydown", onKeyDown);
    };
  }, [router, signA, signB]);

  return <div ref={rootRef}>{children}</div>;
}