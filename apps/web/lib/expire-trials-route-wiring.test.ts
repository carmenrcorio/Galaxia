import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const REPO_ROOT = join(__dirname, "..", "..", "..");
const ROUTE_PATH = "apps/web/app/api/cron/expire-trials/route.ts";

function readRoute(): string {
  return readFileSync(join(REPO_ROOT, ROUTE_PATH), "utf8");
}

describe("expire-trials cron route", () => {
  const src = readRoute();

  it("fails closed on cron auth", () => {
    expect(src).toContain("const secret = process.env.CRON_SECRET;");
    expect(src).toContain("cronBearerMatches");
    expect(src).toMatch(/!cronBearerMatches\([\s\S]{0,200}status:\s*401/);
  });

  it("uses service role and only writes subscription_status to canceled", () => {
    expect(src).toContain("privateEnv.serviceRole");
    expect(src).toContain('update({ subscription_status: "canceled" })');
    expect(src).not.toMatch(/update\(\{[^}]*comped/);
  });
});