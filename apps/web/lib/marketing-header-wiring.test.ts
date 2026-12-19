import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const WEB = join(__dirname, "..");

function read(rel: string): string {
  return readFileSync(join(WEB, rel), "utf8");
}

function bodyRuleBlock(css: string): string {
  const match = css.match(/body\s*\{[^}]*\}/);
  expect(match, "body rule in globals.css").toBeTruthy();
  return match![0];
}

describe("marketing header on public routes", () => {
  it("includes nav.marketing-site-nav on sign-pair pages, picker, and not-found", () => {
    const pairPage = read("app/sign-pairs/[pair]/page.tsx");
    const picker = read("app/sign-pairs/page.tsx");
    const notFound = read("app/not-found.tsx");
    expect(pairPage).toContain("MarketingNavShell");
    expect(picker).toContain("MarketingNavShell");
    expect(notFound).toContain("MarketingNavShell");
    expect(read("components/marketing/marketing-nav.tsx")).toContain('className="marketing-site-nav"');
  });

  it("does not set overflow-x: hidden or overflow-y: auto on body in globals.css", () => {
    const body = bodyRuleBlock(read("app/globals.css"));
    expect(body).not.toMatch(/overflow-x:\s*hidden/);
    expect(body).not.toMatch(/overflow-y:\s*auto/);
  });

  it("clips horizontal overflow on html instead of body", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/html\s*\{[^}]*overflow-x:\s*clip/s);
  });
});