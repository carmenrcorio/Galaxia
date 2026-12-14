import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getApprovedEntry, getStoredEntry } from "./entries";

const pairPage = readFileSync(
  join(__dirname, "..", "..", "app", "sign-pairs", "[pair]", "page.tsx"),
  "utf8"
);

describe("pair page live behavior", () => {
  it("renders love and friendship for aries-taurus and pending for other types", () => {
    expect(getStoredEntry("aries-taurus", "love")).not.toBeNull();
    expect(getStoredEntry("aries-taurus", "friendship")).not.toBeNull();
    expect(getStoredEntry("aries-taurus", "family")).toBeNull();
    expect(getStoredEntry("aries-taurus", "work")).toBeNull();
    expect(getStoredEntry("aries-taurus", "friction")).toBeNull();
    expect(getApprovedEntry("Aries", "Taurus", "family")).toBeNull();
  });

  it("pair page template iterates all five types and shows pending copy", () => {
    expect(pairPage).toContain("SIGN_PAIR_TYPES.map");
    expect(pairPage).toContain("This reading is still being written.");
  });
});