// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MARKETING_NAV_GET_STARTED, MARKETING_NAV_LOGIN } from "../lib/nav-links";
import { QuickChartShell } from "./quick-chart-shell";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: unknown }) => (
    <a href={href}>{children as never}</a>
  ),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/chart",
  useRouter: () => ({ push: () => undefined }),
}));

vi.mock("./cosmic-background-lazy", () => ({
  CosmicBackground: () => <div data-testid="cosmic-background" />,
}));

vi.mock("./timezone-sync", () => ({
  TimezoneSync: () => null,
}));

vi.mock("./trial-banner", () => ({
  TrialBanner: () => <div data-testid="trial-banner" />,
}));

afterEach(() => {
  cleanup();
});

describe("QuickChartShell logged-out funnel", () => {
  it("keeps the signup footer without duplicating the marketing header", () => {
    render(
      <QuickChartShell eyebrow="Quick Chart" title="See anyone's real chart, free.">
        <p>form</p>
      </QuickChartShell>,
    );
    const signup = screen.getByRole("link", { name: `${MARKETING_NAV_GET_STARTED.label} →` });
    expect(signup.getAttribute("href")).toBe(MARKETING_NAV_GET_STARTED.href);
    expect(screen.queryByRole("link", { name: MARKETING_NAV_LOGIN.label })).toBeNull();
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.queryByText("Home")).toBeNull();
  });
});

describe("QuickChartShell signed-in product chrome", () => {
  it("drops signup CTAs when authed; top nav comes from chart layout", () => {
    render(
      <QuickChartShell eyebrow="Quick Chart" title="See anyone's real chart." authed>
        <p>form</p>
      </QuickChartShell>,
    );
    expect(screen.queryByRole("navigation")).toBeNull();
    expect(screen.queryByRole("link", { name: MARKETING_NAV_LOGIN.label })).toBeNull();
    expect(screen.queryByRole("link", { name: `${MARKETING_NAV_GET_STARTED.label} →` })).toBeNull();
    expect(screen.queryByRole("link", { name: "← My constellation" })).toBeNull();
  });
});
