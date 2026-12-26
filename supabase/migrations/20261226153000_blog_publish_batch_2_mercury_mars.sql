-- Batch 2: publish two evergreen synastry communication drafts (week 2 calendar).
-- Slugs were inserted as drafts in 20261214170000_blog_evergreen_drafts.sql.
-- Idempotent: only promotes rows still in draft; link replaces run once per body.

begin;

-- mercury-synastry (Tue week 2)
update public.posts
set
  status = 'published',
  published_at = timestamptz '2026-12-30 12:00:00+00',
  related_slugs = array[
    'synastry-chart-meaning',
    'synastry-aspects-explained',
    'mars-synastry-conflict',
    'fourth-house-synastry-overlays'
  ]::text[],
  updated_at = now()
where slug = 'mercury-synastry'
  and status = 'draft';

update public.posts
set
  body = replace(
    body,
    'Treat this as a lens, not a ruling.',
    'Treat this as a lens, not a ruling. To see your Mercury contacts on paper, [compare two charts](/chart/compare) and start with the aspect list.'
  ),
  updated_at = now()
where slug = 'mercury-synastry'
  and status = 'published'
  and body not like '%/chart/compare%';

update public.posts
set
  body = replace(
    body,
    'The point of the script is the return. A pause with no end date feels like abandonment to the debater. A pause with a time attached feels like a plan.',
    'The point of the script is the return. A pause with no end date feels like abandonment to the debater. A pause with a time attached feels like a plan. When the friction is about pace and heat more than words, [Mars synastry](/mars-synastry-conflict) is the companion read.'
  ),
  updated_at = now()
where slug = 'mercury-synastry'
  and status = 'published'
  and body not like '%/mars-synastry-conflict%';

-- mars-synastry-conflict (Thu week 2)
update public.posts
set
  status = 'published',
  published_at = timestamptz '2027-01-01 12:00:00+00',
  related_slugs = array[
    'mercury-synastry',
    'synastry-aspects-explained',
    'synastry-chart-meaning',
    'eighth-house-synastry-overlays'
  ]::text[],
  updated_at = now()
where slug = 'mars-synastry-conflict'
  and status = 'draft';

update public.posts
set
  body = replace(
    body,
    E'At a calm moment, not mid-fight, ask each other: \u201cWhen we argue, what do you need in the first ten minutes, and what do you need an hour later?\u201d You may find those are two different answers.',
    E'At a calm moment, not mid-fight, ask each other: \u201cWhen we argue, what do you need in the first ten minutes, and what do you need an hour later?\u201d You may find those are two different answers. You can sketch both charts on [Galaxia compare](/chart/compare) and note where your Mars placements sit before you have the talk.'
  ),
  updated_at = now()
where slug = 'mars-synastry-conflict'
  and status = 'published'
  and body not like '%/chart/compare%';

-- Backlink from synastry aspects guide to the new communication pair.
update public.posts
set
  body = replace(
    body,
    E'**Where it shows up:** All three, and it''s especially noticeable in friendships and sibling pairs, where a huge share of the relationship''s daily texture is just talking.',
    E'**Where it shows up:** All three, and it''s especially noticeable in friendships and sibling pairs, where a huge share of the relationship''s daily texture is just talking. When Mercury or Mars contacts are tense instead of easy, [Mercury synastry](/mercury-synastry) and [Mars synastry](/mars-synastry-conflict) walk through debate-vs-shutdown and fight-pace patterns.'
  ),
  updated_at = now()
where slug = 'synastry-aspects-explained'
  and status = 'published'
  and body not like '%/mercury-synastry%';

commit;