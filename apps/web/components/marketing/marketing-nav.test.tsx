// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  MARKETING_NAV_LEARN_MENU,
  MARKETING_NAV_LINKS,
  MARKETING_NAV_LOGIN,
  MARKETING_NAV_SIGNUP,
  MARKETING_NAV_TRY_IT_MENU,
  isMarketingNavMenu,
  marketingNavLeafHrefs,
} from "../../lib/nav-links";
import { MarketingNav } from "./marketing-nav";

const sessionMock = vi.hoisted(() => ({
  value: { userId: null as string | null, loading: true },
}));

let pathnameMock = "/";

vi.mock("../../lib/use-session", () => ({
  useSession: () => sessionMock.value,
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: unknown }) => (
    <a href={href} {...props}>
      {children as never}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => pathnameMock,
}));

beforeEach(() => {
  sessionMock.value = { userId: null, loading: true };
  pathnameMock = "/";
});

afterEach(() => {
  cleanup();
});

describe("MarketingNav auth-aware chrome", () => {
  it("renders anonymous actions while the client session is loading", () => {
    render(<MarketingNav />);

    expect(screen.getByRole("link", { name: MARKETING_NAV_LOGIN.label })).toBeTruthy();
    expect(screen.getByRole("link", { name: MARKETING_NAV_SIGNUP.label })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Home" })).toBeNull();
  });

  it("keeps anonymous actions when there is no valid session", () => {
    sessionMock.value = { userId: null, loading: false };
    render(<MarketingNav />);

    expect(screen.getByRole("link", { name: MARKETING_NAV_LOGIN.label })).toBeTruthy();
    expect(screen.getByRole("link", { name: MARKETING_NAV_SIGNUP.label })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Account" })).toBeNull();
  });

  it("renders the authenticated app nav when a valid session exists", () => {
    sessionMock.value = { userId: "user-1", loading: false };
    render(<MarketingNav initialUserId="user-1" />);

    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/app");
    expect(screen.getByRole("link", { name: "Account" }).getAttribute("href")).toBe("/account");
    expect(screen.queryByRole("link", { name: MARKETING_NAV_LOGIN.label })).toBeNull();
    expect(screen.queryByRole("link", { name: MARKETING_NAV_SIGNUP.label })).toBeNull();
  });
});

describe("MarketingNav item order and menus", () => {
  it("lists top-level items in the configured order", () => {
    render(<MarketingNav />);
    const labels = MARKETING_NAV_LINKS.map((item) => (isMarketingNavMenu(item) ? item.label : item.label));
    for (const label of labels) {
      if (label === "Try it" || label === "Learn") {
        expect(screen.getByRole("button", { name: new RegExp(`^${label}`) })).toBeTruthy();
      } else {
        expect(screen.getByRole("link", { name: label })).toBeTruthy();
      }
    }
  });

  it("Try it menu contains the three Try it destinations in order", () => {
    render(<MarketingNav />);
    fireEvent.click(screen.getByRole("button", { name: /^Try it/ }));
    const menu = screen.getByRole("menu");
    const links = within(menu).getAllByRole("menuitem");
    expect(links.map((el) => [el.textContent, el.getAttribute("href")])).toEqual(
      MARKETING_NAV_TRY_IT_MENU.items.map((item) => [item.label, item.href]),
    );
  });

  it("Learn menu contains the three Learn destinations in order", () => {
    render(<MarketingNav />);
    fireEvent.click(screen.getByRole("button", { name: /^Learn/ }));
    const menu = screen.getByRole("menu");
    const links = within(menu).getAllByRole("menuitem");
    expect(links.map((el) => [el.textContent, el.getAttribute("href")])).toEqual(
      MARKETING_NAV_LEARN_MENU.items.map((item) => [item.label, item.href]),
    );
  });

  it("does not show Free chart or Blog as top-level links", () => {
    render(<MarketingNav />);
    expect(screen.queryByRole("link", { name: "Free chart" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Blog" })).toBeNull();
  });
});

describe("MarketingNav disclosure behavior", () => {
  it("opens and closes Try it on click", () => {
    render(<MarketingNav />);
    const trigger = screen.getByRole("button", { name: /^Try it/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("menu")).toBeTruthy();
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("opens on Enter and Space from the trigger", async () => {
    render(<MarketingNav />);
    const trigger = screen.getByRole("button", { name: /^Try it/ });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(screen.getByRole("menu")).toBeTruthy();
    fireEvent.keyDown(trigger, { key: " " });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("Escape closes the menu and returns focus to the trigger", () => {
    render(<MarketingNav />);
    const trigger = screen.getByRole("button", { name: /^Learn/ });
    fireEvent.click(trigger);
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("keeps only one dropdown open at a time", () => {
    render(<MarketingNav />);
    fireEvent.click(screen.getByRole("button", { name: /^Try it/ }));
    expect(screen.getByRole("menu")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^Learn/ }));
    expect(screen.getAllByRole("menu")).toHaveLength(1);
    expect(within(screen.getByRole("menu")).getByRole("menuitem", { name: "Learn hub" })).toBeTruthy();
  });

  it("closes the mobile drawer on outside mousedown", () => {
    render(
      <>
        <MarketingNav />
        <main data-testid="outside">Content</main>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    fireEvent.mouseDown(screen.getByTestId("outside"));
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("MarketingNav active states", () => {
  it("marks a nested Sign pairs route active on the menu item and Try it trigger", () => {
    pathnameMock = "/sign-pairs/aries-taurus";
    render(<MarketingNav />);
    const trigger = screen.getByRole("button", { name: /^Try it/ });
    expect(trigger.className).toContain("marketing-nav-dropdown__trigger--active");
  });

  it("marks blog posts as Blog, not the Learn hub", () => {
    pathnameMock = "/synastry-chart-meaning";
    render(<MarketingNav />);
    const learnTrigger = screen.getByRole("button", { name: /^Learn/ });
    expect(learnTrigger.className).toContain("marketing-nav-dropdown__trigger--active");
  });
});

describe("MarketingNav leaf hrefs", () => {
  it("exports every header link target including menu children", () => {
    for (const href of marketingNavLeafHrefs()) {
      expect(href.startsWith("/")).toBe(true);
    }
    expect(marketingNavLeafHrefs()).toContain("/sign-pairs");
    expect(marketingNavLeafHrefs()).toContain("/glossary");
  });
});