import { describe, expect, it } from "vitest";
import { shouldCancelExpiredTrial } from "./expire-trials";

const NOW = new Date("2026-12-14T12:00:00.000Z");
const PAST = "2026-12-01T00:00:00.000Z";
const FUTURE = "2026-12-28T00:00:00.000Z";

describe("shouldCancelExpiredTrial", () => {
  it("cancels expired non-comped trialing rows", () => {
    expect(
      shouldCancelExpiredTrial(
        { id: "a", subscription_status: "trialing", trial_ends_at: PAST, comped: false },
        NOW
      )
    ).toBe(true);
  });

  it("skips comped, active, future trial, and missing end", () => {
    expect(
      shouldCancelExpiredTrial(
        { id: "a", subscription_status: "trialing", trial_ends_at: PAST, comped: true },
        NOW
      )
    ).toBe(false);
    expect(
      shouldCancelExpiredTrial(
        { id: "a", subscription_status: "active", trial_ends_at: PAST, comped: false },
        NOW
      )
    ).toBe(false);
    expect(
      shouldCancelExpiredTrial(
        { id: "a", subscription_status: "trialing", trial_ends_at: FUTURE, comped: false },
        NOW
      )
    ).toBe(false);
    expect(
      shouldCancelExpiredTrial(
        { id: "a", subscription_status: "trialing", trial_ends_at: null, comped: false },
        NOW
      )
    ).toBe(false);
  });
});