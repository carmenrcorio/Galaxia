"use client";

import { track } from "@vercel/analytics/react";
import type { ZodiacSign } from "@galaxia/core";
import type { SignPairType } from "./types";

export function trackSignPairView(signA: ZodiacSign, signB: ZodiacSign, type: SignPairType): void {
  track("sign_pair_view", {
    a: signA.toLowerCase(),
    b: signB.toLowerCase(),
    type,
  });
}

export function trackSignPairSwap(): void {
  track("sign_pair_swap");
}

export function trackSignPairCtaClick(surface: "inline" | "closing"): void {
  track("sign_pair_cta_click", { surface });
}