import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SignPairPageReading } from "../../app/sign-pairs/sign-pair-page-reading";
import { SignPairResultBlocks } from "../../components/sign-pairs/sign-pair-result-blocks";
import { SignPairSunLayerNote } from "../../components/sign-pairs/sign-pair-sun-layer-note";
import { getStoredEntry } from "./entries";
import { SIGN_PAIR_TYPES, type SignPairType } from "./types";

const pairPage = readFileSync(
  join(__dirname, "..", "..", "app", "sign-pairs", "[pair]", "page.tsx"),
  "utf8"
);

function firstSentence(looksLike: string): string {
  const match = looksLike.match(/^[^.!?]+[.!?]/);
  return match ? match[0] : looksLike;
}

function buildAriesTaurusPanels() {
  return Object.fromEntries(
    SIGN_PAIR_TYPES.map((type) => {
      const entry = getStoredEntry("aries-taurus", type);
      return [
        type,
        entry
          ? createElement(
              "div",
              null,
              createElement(SignPairResultBlocks, { entry }),
              createElement(SignPairSunLayerNote)
            )
          : null,
      ];
    })
  ) as unknown as Record<SignPairType, React.ReactNode>;
}

describe("sign-pairs pair page static HTML", () => {
  it("does not use Suspense or Loading reading on the pair route page", () => {
    expect(pairPage).not.toContain("Suspense");
    expect(pairPage).not.toContain("Loading reading");
    expect(pairPage).not.toContain("searchParams");
    expect(pairPage).toContain("SignPairPageReading");
    expect(pairPage).toContain("generateStaticParams");
  });

  it("renders five tabs, five readings, and love-only visible panel in static markup", () => {
    const html = renderToStaticMarkup(
      createElement(SignPairPageReading, {
        signA: "Aries",
        signB: "Taurus",
        panels: buildAriesTaurusPanels(),
      })
    );

    expect(html).not.toMatch(/Loading reading/i);
    expect(html.match(/role="tab"/g)?.length).toBe(5);

    for (const type of SIGN_PAIR_TYPES) {
      const entry = getStoredEntry("aries-taurus", type);
      expect(entry).toBeTruthy();
      expect(html).toContain(firstSentence(entry!.looksLike));
    }

    const panelMatches = [...html.matchAll(/role="tabpanel"([^>]*)>/g)];
    expect(panelMatches.length).toBe(5);

    const visiblePanels = panelMatches.filter((m) => !m[1]!.includes("hidden"));
    const hiddenPanels = panelMatches.filter((m) => m[1]!.includes("hidden"));
    expect(visiblePanels.length).toBe(1);
    expect(hiddenPanels.length).toBe(4);
    expect(html).toContain('id="sign-pair-panel-love"');
    expect(html).not.toMatch(/id="sign-pair-panel-love"[^>]*hidden/);
  });
});