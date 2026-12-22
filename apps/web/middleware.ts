import { hasAccess } from "@galaxia/core";
import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { publicEnv } from "./lib/env";
import {
  EMAIL_POST_RATE_LIMIT_MAX,
  EMAIL_POST_RATE_LIMIT_WINDOW_MS,
  getClientKeyFromHeaders,
  isRateLimited
} from "./lib/rate-limit";

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Public, unauthenticated chart-compute routes: no login, so a rate limit
  // is the only abuse cap. Checked and returned before any auth/session work
  // below — these two paths never need the Supabase client. See
  // lib/rate-limit.ts for why this is in-memory and per-instance.
  if (path === "/api/quick-chart" || path === "/api/quick-compare") {
    const key = getClientKeyFromHeaders(request.headers);
    if (isRateLimited(key)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
    return NextResponse.next({ request });
  }

  const emailPostPaths = ["/api/chart-lead", "/api/chart-lead/newsletter-signup", "/api/blog/chart-reading-capture"];
  if (request.method === "POST" && emailPostPaths.includes(path)) {
    const key = `email-post:${getClientKeyFromHeaders(request.headers)}`;
    if (
      isRateLimited(key, Date.now(), {
        windowMs: EMAIL_POST_RATE_LIMIT_WINDOW_MS,
        maxRequests: EMAIL_POST_RATE_LIMIT_MAX
      })
    ) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
    return NextResponse.next({ request });
  }

  // Retired standalone tab. Permanent redirect so old bookmarks/nav caches
  // land on Groups instead of a stub page that looks like a feature.
  if (path === "/app/family-compare" || path.startsWith("/app/family-compare/")) {
    const url = request.nextUrl.clone();
    url.pathname = "/app/groups";
    url.search = "";
    return NextResponse.redirect(url, 308);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      }
    }
  });

  const {
    data: { user }
  } = await supabase.auth.getUser();

  // /connect/[token] is public on purpose (the recipient is not a user yet).
  // Auth-required, entitlement-not-required: the page itself sends logged-out
  // visitors to /signup?next=/connect/<token>. Do not add it to needsAuth.
  // logged-out user can't land there. /start is the post-login resolver — it
  // needs a user to read, then redirects on to /app or /welcome (both gated
  // below), so it is auth-gated but intentionally left out of the entitlement
  // gate. /admin is included here as the cheap "logged in at all" first line
  // — it is NOT the real admin gate (this middleware has no admin_users
  // lookup and never will; that would be a second service-role round trip
  // on every admin request, on top of the one requireAdmin/requireAdminApi
  // already does). The real gate is requireAdmin() in admin/layout.tsx plus
  // requireAdminApi() in every /api/admin/** handler — this only means an
  // anonymous request never even reaches the layout.
  const needsAuth =
    path.startsWith("/app") ||
    path.startsWith("/account") ||
    path.startsWith("/admin") ||
    path === "/welcome" ||
    path === "/start" ||
    path === "/subscribe";
  if (!user && needsAuth) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", `${path}${request.nextUrl.search}`);
    return NextResponse.redirect(url);
  }

  // Entitlement gate: /app/* and /welcome require active, lifetime, comp, or a
  // live trial (grandfathered accounts). New signups are paid-first (no auto
  // trial). /account and /subscribe stay reachable without access so data can
  // always be exported or a plan purchased. Data is never deleted.
  const accessGated = user && (path.startsWith("/app") || path === "/welcome");
  if (accessGated) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_status, trial_ends_at, comped")
      .eq("id", user.id)
      .maybeSingle();
    const entitled = profile
      ? hasAccess({
          status: profile.subscription_status,
          trialEndsAt: profile.trial_ends_at,
          comped: profile.comped === true
        })
      : null;

    const profileMissingGraceMs = 120_000;
    const createdAt = user.created_at ? Date.parse(user.created_at) : 0;
    const profileStillSettling =
      !profile && Number.isFinite(createdAt) && Date.now() - createdAt < profileMissingGraceMs;

    if (!profileStillSettling && entitled !== true) {
      const url = request.nextUrl.clone();
      url.pathname = "/subscribe";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  // /admin here is page routes only (the layout-guarded surface), not
  // /api/admin/** — those handlers must independently return a JSON 403 via
  // requireAdminApi() even for an anonymous caller, not a login redirect.
  // /api/quick-chart and /api/quick-compare are matched only for the rate
  // limit above (handled and returned before the auth logic runs).
  matcher: [
    "/app/:path*",
    "/account/:path*",
    "/admin/:path*",
    "/welcome",
    "/start",
    "/subscribe",
    "/api/quick-chart",
    "/api/quick-compare"
  ]
};
