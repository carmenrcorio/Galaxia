-- VPO-3: sharpen Google Search Console title and meta description (dek)
-- for synastry-aspects-explained and whole-sign-houses-explained.
-- Applied migrations are never edited (ENGINEERING.md §2).
--
-- title is the H1 and document <title>; dek is the meta description.
-- Idempotent: only rows still on the prior title/dek are updated.

update public.posts
set
  title = 'Synastry Aspects Explained: 7 That Shape How You Connect',
  dek = 'Learn what synastry aspects mean: Venus conjunct Mars, Moon square Saturn, and five more chart lines that describe chemistry, comfort, and friction.'
where slug = 'synastry-aspects-explained'
  and title = '7 Synastry Aspects That Reveal How Relationships Feel'
  and dek = 'Venus conjunct Mars, Moon square Saturn, and 5 more synastry aspects that shape how a relationship feels. Here is what those lines describe.';

update public.posts
set
  title = 'Whole Sign Houses Explained: Why Charts Look Different',
  dek = 'Same birth data, different house placements? Whole Sign vs Placidus changes where planets fall. Learn how Whole Sign houses work and why sites disagree.'
where slug = 'whole-sign-houses-explained'
  and title = 'Whole Sign Houses Explained (and Why Charts Differ)'
  and dek = 'Why does your chart look different on different sites? Often it is the house system. Here is how Whole Sign houses work, and why the same birth can differ.';