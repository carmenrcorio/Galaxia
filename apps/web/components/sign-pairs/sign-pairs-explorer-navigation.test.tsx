// @vitest-environment jsdom

import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SignPairsExplorer } from "../../app/sign-pairs/sign-pairs-explorer";

const replace = vi.fn();

let searchParamsString = "type=friction";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: unknown }) => (
    <a href={href}>{children as never}</a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(searchParamsString),
}));

vi.mock("../../lib/sign-pairs/analytics", () => ({
  trackSignPairSwap: vi.fn(),
  trackSignPairView: vi.fn(),
}));

afterEach(() => {
  cleanup();
  replace.mockClear();
});

beforeEach(() => {
  window.history.replaceState(null, "", "/sign-pairs?a=aries&b=taurus&type=friction");
  searchParamsString = "type=friction";
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

describe("SignPairsExplorer in-site navigation", () => {
  it("reads window.location when useSearchParams still reflects the previous route", async () => {
    const { rerender } = render(<SignPairsExplorer />);

    expect(document.getElementById("sign-pair-tab-friction")?.getAttribute("aria-selected")).toBe(
      "true"
    );
    expect(replace).not.toHaveBeenCalledWith(
      expect.stringMatching(/type=love/),
      expect.anything()
    );

    searchParamsString = "a=aries&b=taurus&type=friction";
    rerender(<SignPairsExplorer />);

    await waitFor(() => {
      expect(document.getElementById("sign-pair-tab-friction")?.getAttribute("aria-selected")).toBe(
        "true"
      );
    });

    expect(replace).not.toHaveBeenCalledWith(
      expect.stringMatching(/type=love/),
      expect.anything()
    );
  });
});