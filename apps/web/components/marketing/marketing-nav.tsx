"use client";

/**
 * Marketing landing nav — shared across the homepage and every standalone
 * marketing page (`/why-galaxia`, `/generations`, `/meet-vela`, `/security`,
 * `/pricing`). Reuses the same collapse pattern as
 * apps/web/components/app-nav.tsx (and its .app-nav-links / .app-nav-trigger-btn /
 * .app-nav-drawer / .app-nav-drawer-link CSS in globals.css, shared by both navs)
 * instead of duplicating a second mobile-menu implementation.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { marketingNavHrefIsActive } from "../../lib/nav-active";
import {
  MARKETING_NAV_BRAND_HREF,
  MARKETING_NAV_LEARN_MENU,
  MARKETING_NAV_LINKS,
  MARKETING_NAV_LOGIN,
  MARKETING_NAV_SIGNUP,
  MARKETING_NAV_TRY_IT_MENU,
  isMarketingNavMenu,
  type MarketingNavMenu,
  type NavLink,
} from "../../lib/nav-links";
import { useSession } from "../../lib/use-session";
import { AppNav } from "../app-nav";

const HOVER_OPEN_MS = 120;
const HOVER_CLOSE_MS = 200;

type OpenMenuId = "try-it" | "learn" | null;

export function MarketingNav({ initialUserId }: { initialUserId?: string | null } = {}) {
  const { userId } = useSession(initialUserId);

  if (userId) return <AppNav />;

  return <AnonymousMarketingNav />;
}

function AnonymousMarketingNav() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenuId>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setDrawerOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (navRef.current?.contains(target)) return;
      setDrawerOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [drawerOpen]);

  const closeMenus = useCallback(() => setOpenMenu(null), []);

  return (
    <>
    <nav className="marketing-site-nav" ref={navRef}>
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: 68,
          paddingTop: 10,
          paddingBottom: 10,
        }}
      >
        <Link
          href={MARKETING_NAV_BRAND_HREF}
          style={{
            fontFamily: "var(--serif)",
            fontWeight: 600,
            fontSize: "1.42rem",
            color: "var(--gold)",
            letterSpacing: ".01em",
            flexShrink: 0,
          }}
        >
          Galax<span style={{ fontStyle: "italic", fontWeight: 500 }}>ia</span>
        </Link>

        <div className="app-nav-links marketing-nav-links">
          {MARKETING_NAV_LINKS.map((item) =>
            isMarketingNavMenu(item) ? (
              <NavDropdown
                key={item.label}
                menu={item}
                menuId={item === MARKETING_NAV_TRY_IT_MENU ? "try-it" : "learn"}
                openMenu={openMenu}
                setOpenMenu={setOpenMenu}
                pathname={pathname}
                onCloseAll={closeMenus}
              />
            ) : (
              <DesktopLink key={item.href} href={item.href} pathname={pathname}>
                {item.label}
              </DesktopLink>
            ),
          )}
          <Link
            href={MARKETING_NAV_LOGIN.href as never}
            className="pill-link"
            style={{ padding: "9px 18px", borderRadius: 100, fontSize: ".86rem" }}
          >
            {MARKETING_NAV_LOGIN.label}
          </Link>
          <Link
            href={MARKETING_NAV_SIGNUP.href as never}
            className="pill-link--gold"
            style={{ padding: "9px 18px", borderRadius: 100, fontSize: ".86rem" }}
          >
            {MARKETING_NAV_SIGNUP.label}
          </Link>
        </div>

        <button
          type="button"
          className="app-nav-trigger-btn"
          aria-label={drawerOpen ? "Close menu" : "Open menu"}
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen((o) => !o)}
        >
          {drawerOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      {drawerOpen ? (
        <div className="container app-nav-drawer marketing-nav-drawer">
          {MARKETING_NAV_LINKS.map((item) =>
            isMarketingNavMenu(item) ? (
              <DrawerMenuGroup
                key={item.label}
                menu={item}
                pathname={pathname}
                onNavigate={() => setDrawerOpen(false)}
              />
            ) : (
              <DrawerLink key={item.href} href={item.href} pathname={pathname} onNavigate={() => setDrawerOpen(false)}>
                {item.label}
              </DrawerLink>
            ),
          )}
          <Link
            href={MARKETING_NAV_LOGIN.href as never}
            className="app-nav-drawer-link"
            onClick={() => setDrawerOpen(false)}
          >
            {MARKETING_NAV_LOGIN.label}
          </Link>
          <Link
            href={MARKETING_NAV_SIGNUP.href as never}
            className="app-nav-drawer-link app-nav-drawer-link--gold"
            onClick={() => setDrawerOpen(false)}
          >
            {MARKETING_NAV_SIGNUP.label}
          </Link>
        </div>
      ) : null}
    </nav>
    <div className="marketing-site-nav-spacer" aria-hidden="true" />
    </>
  );
}

function menuIsActive(menu: MarketingNavMenu, pathname: string): boolean {
  return menu.items.some((link) => marketingNavHrefIsActive(pathname, link.href));
}

function DesktopLink({
  href,
  children,
  pathname,
}: {
  href: string;
  children: ReactNode;
  pathname: string;
}) {
  const active = marketingNavHrefIsActive(pathname, href);
  return (
    <Link
      href={href as never}
      className={active ? "app-nav-link app-nav-link--active" : "app-nav-link"}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </Link>
  );
}

function DrawerLink({
  href,
  children,
  pathname,
  onNavigate,
}: {
  href: string;
  children: ReactNode;
  pathname: string;
  onNavigate: () => void;
}) {
  const active = marketingNavHrefIsActive(pathname, href);
  return (
    <Link
      href={href as never}
      className={active ? "app-nav-drawer-link app-nav-drawer-link--active" : "app-nav-drawer-link"}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
    >
      {children}
    </Link>
  );
}

function DrawerMenuGroup({
  menu,
  pathname,
  onNavigate,
}: {
  menu: MarketingNavMenu;
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <div className="marketing-nav-drawer-group" role="group" aria-label={menu.label}>
      <div className="marketing-nav-drawer-group__heading">{menu.label}</div>
      {menu.items.map((link) => (
        <DrawerLink key={link.href} href={link.href} pathname={pathname} onNavigate={onNavigate}>
          {link.label}
        </DrawerLink>
      ))}
    </div>
  );
}

function NavDropdown({
  menu,
  menuId,
  openMenu,
  setOpenMenu,
  pathname,
  onCloseAll,
}: {
  menu: MarketingNavMenu;
  menuId: Exclude<OpenMenuId, null>;
  openMenu: OpenMenuId;
  setOpenMenu: (id: OpenMenuId) => void;
  pathname: string;
  onCloseAll: () => void;
}) {
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isOpen = openMenu === menuId;
  const triggerActive = menuIsActive(menu, pathname);

  const clearHoverTimers = () => {
    if (openTimer.current) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
    }
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const openThis = useCallback(() => {
    setOpenMenu(menuId);
  }, [menuId, setOpenMenu]);

  const toggle = () => {
    clearHoverTimers();
    setOpenMenu(isOpen ? null : menuId);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      onCloseAll();
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [isOpen, onCloseAll]);

  useEffect(() => {
    if (!isOpen) return;
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      onCloseAll();
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, [isOpen, onCloseAll]);

  const onTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      onCloseAll();
      triggerRef.current?.focus();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) openThis();
      const first = panelRef.current?.querySelector<HTMLElement>("a[href]");
      first?.focus();
      return;
    }
  };

  const onPanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const links = panelRef.current
      ? Array.from(panelRef.current.querySelectorAll<HTMLAnchorElement>("a[href]"))
      : [];
    const index = links.findIndex((el) => el === document.activeElement);

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onCloseAll();
      triggerRef.current?.focus();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = links[Math.min(index + 1, links.length - 1)] ?? links[0];
      next?.focus();
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (index <= 0) {
        triggerRef.current?.focus();
        return;
      }
      links[index - 1]?.focus();
    }
    if (event.key === "Tab") {
      onCloseAll();
    }
  };

  return (
    <div
      className="marketing-nav-dropdown"
      ref={rootRef}
      onMouseEnter={() => {
        clearHoverTimers();
        openTimer.current = setTimeout(() => openThis(), HOVER_OPEN_MS);
      }}
      onMouseLeave={() => {
        clearHoverTimers();
        closeTimer.current = setTimeout(() => {
          if (openMenu === menuId) onCloseAll();
        }, HOVER_CLOSE_MS);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={
          triggerActive
            ? "marketing-nav-dropdown__trigger marketing-nav-dropdown__trigger--active"
            : "marketing-nav-dropdown__trigger"
        }
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-haspopup="true"
        onClick={toggle}
        onKeyDown={onTriggerKeyDown}
      >
        {menu.label}
        <ChevronIcon open={isOpen} />
      </button>
      {isOpen ? (
        <UpdatePanelPosition panelRef={panelRef}>
          <div
            id={panelId}
            ref={panelRef}
            role="menu"
            className="marketing-nav-dropdown__panel glass-card"
            onKeyDown={onPanelKeyDown}
          >
            {menu.items.map((link: NavLink) => {
              const active = marketingNavHrefIsActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href as never}
                  role="menuitem"
                  className={
                    active
                      ? "marketing-nav-dropdown__link marketing-nav-dropdown__link--active"
                      : "marketing-nav-dropdown__link"
                  }
                  aria-current={active ? "page" : undefined}
                  onClick={onCloseAll}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </UpdatePanelPosition>
      ) : null}
    </div>
  );
}

function UpdatePanelPosition({
  panelRef,
  children,
}: {
  panelRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const adjust = () => {
      panel.style.left = "";
      panel.style.right = "";
      panel.style.transform = "";
      const rect = panel.getBoundingClientRect();
      const margin = 12;
      if (rect.right > window.innerWidth - margin) {
        const shift = rect.right - (window.innerWidth - margin);
        panel.style.transform = `translateX(-${shift}px)`;
      }
      if (rect.left < margin) {
        const shift = margin - rect.left;
        panel.style.transform = `translateX(${shift}px)`;
      }
    };
    adjust();
    window.addEventListener("resize", adjust);
    return () => window.removeEventListener("resize", adjust);
  }, [panelRef]);

  return children;
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={open ? "marketing-nav-dropdown__chevron marketing-nav-dropdown__chevron--open" : "marketing-nav-dropdown__chevron"}
    >
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 5.5h14M3 10h14M3 14.5h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}