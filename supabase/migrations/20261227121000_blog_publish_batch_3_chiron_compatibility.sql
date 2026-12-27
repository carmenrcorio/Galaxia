-- Batch 3: publish two evergreen drafts (week 3 calendar: Chiron synastry + score debunk).
-- Slugs were inserted as drafts in 20261214170000_blog_evergreen_drafts.sql.
-- Idempotent: only promotes rows still in draft; link replaces run once per body.

begin;

-- chiron-synastry (Tue week 3)
update public.posts
set
  status = 'published',
  published_at = timestamptz '2026-01-06 12:00:00+00',
  related_slugs = array[
    'synastry-aspects-explained',
    'fourth-house-synastry-overlays',
    'reading-chart-of-someone-who-died',
    'what-a-chart-cannot-tell-you'
  ]::text[],
  updated_at = now()
where slug = 'chiron-synastry'
  and status = 'draft';

update public.posts
set
  body = replace(
    body,
    'In [synastry](/synastry-aspects-explained), you compare the positions in one chart to the positions in another and look at the angles between them.',
    'In [synastry](/synastry-aspects-explained), you compare the positions in one chart to the positions in another and look at the angles between them. To see yours on paper, [compare two charts](/chart/compare) and note which planets sit on each other''s Chiron before you talk about tender spots.'
  ),
  updated_at = now()
where slug = 'chiron-synastry'
  and status = 'published'
  and body not like '%/chart/compare%';

update public.posts
set
  body = replace(
    body,
    'Third, it reframes the intensity.',
    'Third, it reframes the intensity. Home and family history often sit underneath that intensity; [4th house synastry overlays](/fourth-house-synastry-overlays) name when a partner''s chart lands on your roots.'
  ),
  updated_at = now()
where slug = 'chiron-synastry'
  and status = 'published'
  and body not like '%/fourth-house-synastry-overlays%';

update public.posts
set
  body = replace(
    body,
    'These contacts can feel dramatic because they bring up something older than the relationship.',
    'These contacts can feel dramatic because they bring up something older than the relationship. When the tenderness is tied to loss rather than a living partner, [reading the chart of someone who has died](/reading-chart-of-someone-who-died) is one way people sit with that grief using something concrete.'
  ),
  updated_at = now()
where slug = 'chiron-synastry'
  and status = 'published'
  and body not like '%/reading-chart-of-someone-who-died%';

-- compatibility-score-math-95-percent-match (Thu week 3)
update public.posts
set
  status = 'published',
  published_at = timestamptz '2026-01-08 12:00:00+00',
  related_slugs = array[
    'compatibility-scores-wrong-question',
    'synastry-aspects-explained',
    'what-a-chart-cannot-tell-you',
    'synastry-chart-meaning'
  ]::text[],
  updated_at = now()
where slug = 'compatibility-score-math-95-percent-match'
  and status = 'draft';

update public.posts
set
  body = replace(
    body,
    'Rather than one total, ask what each part seems to say.',
    'Rather than one total, ask what each part seems to say. [Compare two charts](/chart/compare) on Galaxia and read Venus, Mars, and Moon contacts without collapsing them into one number.'
  ),
  updated_at = now()
where slug = 'compatibility-score-math-95-percent-match'
  and status = 'published'
  and body not like '%/chart/compare%';

commit;