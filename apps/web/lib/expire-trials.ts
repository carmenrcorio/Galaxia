/**
 * Pick profiles whose card-optional trial has ended and should be marked
 * `canceled`. Mirrors the backfill in product_access RLS migration; the cron
 * keeps new expirations honest for admin reporting. hasAccess already denies
 * these rows while still `trialing` + past trial_ends_at.
 */

export interface ExpirableTrialProfile {
  id: string;
  subscription_status: string | null;
  trial_ends_at: string | null;
  comped: boolean | null;
}

export function shouldCancelExpiredTrial(
  profile: ExpirableTrialProfile,
  now: Date = new Date()
): boolean {
  if (profile.comped === true) return false;
  if (profile.subscription_status !== "trialing") return false;
  if (!profile.trial_ends_at) return false;
  const end = new Date(profile.trial_ends_at);
  return !Number.isNaN(end.getTime()) && end.getTime() <= now.getTime();
}