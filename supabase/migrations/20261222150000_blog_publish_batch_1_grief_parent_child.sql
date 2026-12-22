-- VPO-6 batch 1: publish two evergreen drafts (parent-child + grief themes).
-- Slugs were inserted as drafts in 20261214170000_blog_evergreen_drafts.sql.
-- Idempotent: only promotes rows still in draft; link replaces run once per body.

begin;

-- fourth-house-synastry-overlays (parent-child / home roots)
update public.posts
set
  status = 'published',
  published_at = timestamptz '2026-12-18 12:00:00+00',
  related_slugs = array[
    'synastry-chart-meaning',
    'chart-without-birth-time',
    'moon-square-saturn-parent-child'
  ]::text[],
  updated_at = now()
where slug = 'fourth-house-synastry-overlays'
  and status = 'draft';

update public.posts
set
  body = replace(
    body,
    'A Moon overlay might awaken old needs that never got met.',
    'A Moon overlay might awaken old needs that never got met. Hard Saturn contacts in family charts are their own essay: [Moon square Saturn between a parent and a child](/moon-square-saturn-parent-child).'
  ),
  updated_at = now()
where slug = 'fourth-house-synastry-overlays'
  and status = 'published'
  and body not like '%/moon-square-saturn-parent-child%';

-- eighth-house-synastry-overlays (grief / vulnerability cluster)
update public.posts
set
  status = 'published',
  published_at = timestamptz '2026-12-21 12:00:00+00',
  related_slugs = array[
    'whole-sign-houses-explained',
    'synastry-chart-meaning',
    'reading-chart-of-someone-who-died'
  ]::text[],
  updated_at = now()
where slug = 'eighth-house-synastry-overlays'
  and status = 'draft';

update public.posts
set
  body = replace(
    body,
    'These are the places where you cannot fully control the outcome.',
    'These are the places where you cannot fully control the outcome. For grief after someone is gone, [reading the chart of someone who has died](/reading-chart-of-someone-who-died) is one grounded way to sit with loss using something specific.'
  ),
  updated_at = now()
where slug = 'eighth-house-synastry-overlays'
  and status = 'published'
  and body not like '%/reading-chart-of-someone-who-died%';

-- Backlinks from the existing grief and parent-child pillar posts.
update public.posts
set
  body = replace(
    body,
    'The synastry shows you the architecture of that particular relationship: where you understood each other without trying, and where you were always translating, and what the dynamics were that neither of you named while you had the chance. Some people find that information useful.',
    'The synastry shows you the architecture of that particular relationship: where you understood each other without trying, and where you were always translating, and what the dynamics were that neither of you named while you had the chance. [8th house overlays](/eighth-house-synastry-overlays) often name where that closeness felt exposing. Some people find that information useful.'
  ),
  related_slugs = array[
    'what-a-chart-cannot-tell-you',
    'nobody-has-your-grandmother',
    'eighth-house-synastry-overlays'
  ]::text[],
  updated_at = now()
where slug = 'reading-chart-of-someone-who-died'
  and status = 'published'
  and body not like '%/eighth-house-synastry-overlays%';

update public.posts
set
  body = replace(
    body,
    'This post is the family version, because the parent-child chart is where the pattern often starts, and where it can run for decades before anyone has language for it.',
    'This post is the family version, because the parent-child chart is where the pattern often starts, and where it can run for decades before anyone has language for it. When home starts to feel like childhood again, the [4th house overlay](/fourth-house-synastry-overlays) is another lens worth checking.'
  ),
  related_slugs = array[
    'synastry-aspects-explained',
    'mothers-moon-sign-apology',
    'fourth-house-synastry-overlays'
  ]::text[],
  updated_at = now()
where slug = 'moon-square-saturn-parent-child'
  and status = 'published'
  and body not like '%/fourth-house-synastry-overlays%';

commit;