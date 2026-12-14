import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { publicEnv } from "../../../../lib/env";
import { privateEnv } from "../../../../lib/env.server";
import { cronBearerMatches } from "../../../../lib/cron-auth";
import { shouldCancelExpiredTrial } from "../../../../lib/expire-trials";

export const runtime = "nodejs";
export const maxDuration = 120;

/**
 * Hourly hygiene: flip expired card-optional trials to `canceled`. Access is
 * already enforced by hasAccess + RLS; this keeps subscription_status honest.
 */
export async function GET(req: Request) {
  return handle(req);
}
export async function POST(req: Request) {
  return handle(req);
}

async function handle(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not configured; refusing to run." }, { status: 503 });
  }
  if (!cronBearerMatches(req.headers.get("authorization"), secret)) {
    return new NextResponse(null, { status: 401 });
  }

  if (!publicEnv.supabaseUrl || !privateEnv.serviceRole) {
    return NextResponse.json({ error: "Server is missing Supabase service configuration." }, { status: 500 });
  }

  const supabase = createClient(publicEnv.supabaseUrl, privateEnv.serviceRole, {
    auth: { persistSession: false }
  });

  const now = new Date();
  const { data: rows, error } = await supabase
    .from("profiles")
    .select("id, subscription_status, trial_ends_at, comped")
    .eq("subscription_status", "trialing")
    .not("trial_ends_at", "is", null)
    .lte("trial_ends_at", now.toISOString());

  if (error) {
    return NextResponse.json({ error: "Profile scan failed." }, { status: 500 });
  }

  const toCancel = (rows ?? []).filter((row) =>
    shouldCancelExpiredTrial({
      id: row.id as string,
      subscription_status: row.subscription_status as string | null,
      trial_ends_at: row.trial_ends_at as string | null,
      comped: row.comped as boolean | null
    }, now)
  );

  let updated = 0;
  for (const row of toCancel) {
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ subscription_status: "canceled" })
      .eq("id", row.id)
      .eq("subscription_status", "trialing");
    if (!updateError) updated += 1;
  }

  return NextResponse.json({
    ok: true,
    scanned: rows?.length ?? 0,
    canceled: updated,
    skippedComped: (rows?.length ?? 0) - toCancel.length
  });
}