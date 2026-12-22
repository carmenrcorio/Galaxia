import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { deriveHeaderCopy } from "../components/paywall";
import { hasAccess } from "@galaxia/core";

const REPO_ROOT = join(__dirname, "..", "..", "..");

function read(rel: string): string {
  return readFileSync(join(REPO_ROOT, rel), "utf8");
}

describe("paid-first signup (VPO-5)", () => {
  const migration = read("supabase/migrations/20261222140000_no_auto_trial_on_signup.sql");

  it("handle_new_user seeds canceled with no trial end", () => {
    expect(migration).toContain("create or replace function public.handle_new_user()");
    expect(migration).toMatch(/values\s*\(\s*new\.id,\s*'canceled',\s*null\s*\)/);
    expect(migration).not.toContain("'trialing'");
    expect(migration).not.toContain("interval '14 days'");
  });

  it("profiles.subscription_status default is canceled, not trialing", () => {
    expect(migration).toMatch(/alter column subscription_status set default 'canceled'/);
  });

  it("signup metadata no longer promises a free start", () => {
    const page = read("apps/web/app/signup/page.tsx");
    expect(page).not.toMatch(/Start free/i);
    expect(page).not.toMatch(/No credit card/i);
    expect(page).toMatch(/Subscribe to unlock/i);
  });

  it("a trigger-shaped new account has no access until subscribed", () => {
    const now = new Date("2026-12-22T12:00:00.000Z");
    expect(
      hasAccess({ status: "canceled", trialEndsAt: null, comped: false }, now)
    ).toBe(false);
  });

  it("paywall copy for paid-first canceled shape does not claim a ended trial", () => {
    const copy = deriveHeaderCopy("canceled", null);
    expect(copy.eyebrow).toBeNull();
    expect(copy.body.toLowerCase()).toContain("subscribe");
    expect(copy.body).not.toMatch(/trial/i);
  });
});