-- Hero images for the two published house-overlay guides (batch 1).
-- Idempotent. Sets only hero_image_url and hero_image_alt.
-- PNGs live at apps/web/public/blog/<slug>/hero.png (1600x840).

update public.posts
set
  hero_image_url = '/blog/fourth-house-synastry-overlays/hero.png',
  hero_image_alt = $alt_fourth_house_synastry_overlays$Decorative illustration: a gold house outline above curved teal roots, with a pale crescent and faint rings on a starry navy field, suggesting home and private comfort.$alt_fourth_house_synastry_overlays$
where slug = 'fourth-house-synastry-overlays'
  and (
    hero_image_url is distinct from '/blog/fourth-house-synastry-overlays/hero.png'
    or hero_image_alt is distinct from $alt_fourth_house_synastry_overlays$Decorative illustration: a gold house outline above curved teal roots, with a pale crescent and faint rings on a starry navy field, suggesting home and private comfort.$alt_fourth_house_synastry_overlays$
  );

update public.posts
set
  hero_image_url = '/blog/eighth-house-synastry-overlays/hero.png',
  hero_image_alt = $alt_eighth_house_synastry_overlays$Decorative illustration: two soft overlapping circles in teal and lavender with a small gold point where they meet, linked by thin lines on a dark starfield, suggesting layered closeness.$alt_eighth_house_synastry_overlays$
where slug = 'eighth-house-synastry-overlays'
  and (
    hero_image_url is distinct from '/blog/eighth-house-synastry-overlays/hero.png'
    or hero_image_alt is distinct from $alt_eighth_house_synastry_overlays$Decorative illustration: two soft overlapping circles in teal and lavender with a small gold point where they meet, linked by thin lines on a dark starfield, suggesting layered closeness.$alt_eighth_house_synastry_overlays$
  );