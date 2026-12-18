// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { parseSignPairTypeParam } from "../../app/sign-pairs/parse-sign-pair-type-param";
import { applySignPairTabSelection } from "../../app/sign-pairs/sign-pair-tab-controller";
import {
  buildSignPairsPickerSearch,
  pairPageUrlForType,
  pickAnotherPairHref,
  shouldStripTypeQueryParam,
  signPairPageHref,
} from "../../app/sign-pairs/sign-pair-tab-utils";

describe("parseSignPairTypeParam", () => {
  it("defaults missing type to love", () => {
    expect(parseSignPairTypeParam(null)).toBe("love");
    expect(parseSignPairTypeParam(undefined)).toBe("love");
  });

  it("accepts valid relationship types", () => {
    expect(parseSignPairTypeParam("friction")).toBe("friction");
    expect(parseSignPairTypeParam("WORK")).toBe("work");
  });

  it("falls back invalid type to love", () => {
    expect(parseSignPairTypeParam("romance")).toBe("love");
  });
});

describe("pickAnotherPairHref", () => {
  it("includes a, b, and type when not love", () => {
    expect(pickAnotherPairHref("Aries", "Taurus", "friction")).toBe(
      "/sign-pairs?a=aries&b=taurus&type=friction"
    );
  });

  it("omits type for love", () => {
    expect(pickAnotherPairHref("Aries", "Taurus", "love")).toBe("/sign-pairs?a=aries&b=taurus");
  });
});

describe("buildSignPairsPickerSearch", () => {
  it("treats missing type as love without query param", () => {
    expect(buildSignPairsPickerSearch("Aries", "Taurus", "love")).toBe("?a=aries&b=taurus");
  });
});

describe("signPairPageHref", () => {
  it("uses canonical zodiac order in the path", () => {
    expect(signPairPageHref("Leo", "Gemini", "friction")).toBe("/sign-pairs/gemini-leo?type=friction");
  });
});

describe("shouldStripTypeQueryParam", () => {
  it("strips invalid and explicit love", () => {
    expect(shouldStripTypeQueryParam("banana")).toBe(true);
    expect(shouldStripTypeQueryParam("love")).toBe(true);
    expect(shouldStripTypeQueryParam("friction")).toBe(false);
    expect(shouldStripTypeQueryParam(null)).toBe(false);
  });
});

describe("pairPageUrlForType", () => {
  it("omits query string when love is selected", () => {
    expect(pairPageUrlForType("/sign-pairs/aries-taurus", "love")).toBe("/sign-pairs/aries-taurus");
  });

  it("adds type query for non-love tabs", () => {
    expect(pairPageUrlForType("/sign-pairs/aries-taurus", "friction")).toBe(
      "/sign-pairs/aries-taurus?type=friction"
    );
  });
});

describe("applySignPairTabSelection", () => {
  it("shows only the selected tabpanel", () => {
    document.body.innerHTML = `
      <div id="root">
        <button role="tab" id="sign-pair-tab-love" aria-selected="true" class="sign-pairs-type-tab sign-pairs-type-tab--active" tabindex="0"></button>
        <button role="tab" id="sign-pair-tab-friction" aria-selected="false" class="sign-pairs-type-tab" tabindex="-1"></button>
        <div role="tabpanel" id="sign-pair-panel-love"></div>
        <div role="tabpanel" id="sign-pair-panel-friction" hidden></div>
      </div>
    `;
    const root = document.getElementById("root")!;
    applySignPairTabSelection(root, "friction");

    const loveTab = document.getElementById("sign-pair-tab-love")!;
    const frictionTab = document.getElementById("sign-pair-tab-friction")!;
    expect(loveTab.getAttribute("aria-selected")).toBe("false");
    expect(frictionTab.getAttribute("aria-selected")).toBe("true");
    expect(frictionTab.classList.contains("sign-pairs-type-tab--active")).toBe(true);
    expect(document.getElementById("sign-pair-panel-love")!.hasAttribute("hidden")).toBe(true);
    expect(document.getElementById("sign-pair-panel-friction")!.hasAttribute("hidden")).toBe(false);
  });
});