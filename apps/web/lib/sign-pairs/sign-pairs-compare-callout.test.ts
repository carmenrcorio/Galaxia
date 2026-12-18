// @vitest-environment jsdom

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SignPairPageReading } from "../../app/sign-pairs/sign-pair-page-reading";
import { SignPairReadingPanel } from "../../app/sign-pairs/sign-pair-reading-panel";
import {
  SIGN_PAIRS_COMPARE_CALLOUT_COPY,
  SignPairsCompareCallout,
} from "../../components/sign-pairs/sign-pairs-compare-callout";
import { SignPairResultBlocks } from "../../components/sign-pairs/sign-pair-result-blocks";
import { SignPairSunLayerNote } from "../../components/sign-pairs/sign-pair-sun-layer-note";
import { RelatedLinks } from "../../components/marketing/related-links";
import { getStoredEntry } from "./entries";
import { relatedPairLinks } from "./related-pairs";
import { SIGN_PAIR_TYPES, type SignPairType } from "./types";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: unknown;
    className?: string;
  }) => createElement("a", { href, className }, children as never),
}));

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

function assertSingleCallout(html: string): void {
  expect(html.match(/data-sign-pairs-compare-callout/g)?.length ?? 0).toBe(1);
  expect(html.match(/article-closing-cta/g)?.length ?? 0).toBe(0);
  expect(html).toContain(SIGN_PAIRS_COMPARE_CALLOUT_COPY.heading);
  expect(html).toContain(SIGN_PAIRS_COMPARE_CALLOUT_COPY.body);
  expect(html).toContain(SIGN_PAIRS_COMPARE_CALLOUT_COPY.button);
  expect(html).toContain(`href="${SIGN_PAIRS_COMPARE_CALLOUT_COPY.href}"`);
}

describe("sign-pairs compare callout", () => {
  it("renders the approved copy and link on the standalone callout", () => {
    const html = renderToStaticMarkup(createElement(SignPairsCompareCallout));
    assertSingleCallout(html);
  });

  it("includes exactly one callout on the pair page reading panel markup", () => {
    const html = renderToStaticMarkup(
      createElement(SignPairPageReading, {
        signA: "Aries",
        signB: "Taurus",
        panels: buildAriesTaurusPanels(),
      })
    );
    assertSingleCallout(html);
  });

  it("orders pair page blocks as reading card, callout, pick another, then related pairs", () => {
    const readingHtml = renderToStaticMarkup(
      createElement(SignPairPageReading, {
        signA: "Aries",
        signB: "Taurus",
        panels: buildAriesTaurusPanels(),
      })
    );
    const relatedHtml = renderToStaticMarkup(
      createElement(RelatedLinks, {
        heading: "Related pairs",
        links: relatedPairLinks("aries-taurus"),
        bare: true,
      })
    );
    const html = `${readingHtml}${relatedHtml}`;

    const readingIdx = html.indexOf('class="sign-pairs-result glass-card"');
    const calloutIdx = html.indexOf("data-sign-pairs-compare-callout");
    const pickIdx = html.indexOf("Pick another pair");
    const relatedIdx = html.indexOf("Related pairs");

    expect(readingIdx).toBeGreaterThan(-1);
    expect(calloutIdx).toBeGreaterThan(readingIdx);
    expect(pickIdx).toBeGreaterThan(calloutIdx);
    expect(relatedIdx).toBeGreaterThan(pickIdx);
  });

  it("includes one callout on the explorer reading panel between the card and full-page link", () => {
    const { container } = render(
      createElement(
        SignPairReadingPanel,
        {
          signA: "Aries",
          signB: "Taurus",
          selectedType: "love",
          onSelectType: () => undefined,
          panelKey: 0,
          reducedMotion: true,
          showFullPageLink: true,
          children: createElement("p", null, "Sample reading"),
        }
      )
    );

    const callouts = container.querySelectorAll("[data-sign-pairs-compare-callout]");
    expect(callouts.length).toBe(1);
    expect(container.textContent).toContain(SIGN_PAIRS_COMPARE_CALLOUT_COPY.heading);

    const article = container.querySelector("article.sign-pairs-result");
    const callout = callouts[0]!;
    const fullPage = container.querySelector(".sign-pair-inline-cta");
    expect(article!.compareDocumentPosition(callout) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(callout.compareDocumentPosition(fullPage!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
