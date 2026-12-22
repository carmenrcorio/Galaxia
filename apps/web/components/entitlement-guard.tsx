"use client";

import { hasAccess } from "@galaxia/core";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createSupabaseBrowserClient } from "../lib/supabase/client";

const REFRESH_MS = 60_000;

/**
 * Client belt for /app: redirects to /subscribe when entitlement drops (trial
 * end, lapse, or paid-first account without a plan). Middleware runs on
 * navigation; this closes the open-tab + direct Supabase window.
 */
export function EntitlementGuard() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    const supabase = createSupabaseBrowserClient();

    const check = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();
      if (!user || cancelled) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("subscription_status, trial_ends_at, comped")
        .eq("id", user.id)
        .maybeSingle();

      if (cancelled) return;

      const entitled = hasAccess({
        status: (profile?.subscription_status as string | null) ?? null,
        trialEndsAt: (profile?.trial_ends_at as string | null) ?? null,
        comped: profile?.comped === true
      });

      if (!entitled) {
        router.replace("/subscribe");
      }
    };

    void check();
    const interval = window.setInterval(() => void check(), REFRESH_MS);
    const onFocus = () => void check();
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [router]);

  return null;
}