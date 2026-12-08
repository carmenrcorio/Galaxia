/**
 * Lightweight bot signals for public POST forms. Not a substitute for Vercel
 * Bot Protection (dashboard toggle) — just rejects obvious automated posts.
 */

export const HONEYPOT_FIELD = "website";

export function honeypotTripped(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}