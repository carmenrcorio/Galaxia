-- Hero images for batch 3 posts (title-on-navy PNGs).
-- Idempotent. Sets only hero_image_url and hero_image_alt.
-- PNGs live at apps/web/public/blog/<slug>/hero.png (1600x840).

update public.posts
set
  hero_image_url = '/blog/chiron-synastry/hero.png',
  hero_image_alt = $alt_chiron_synastry$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_chiron_synastry$
where slug = 'chiron-synastry'
  and (
    hero_image_url is distinct from '/blog/chiron-synastry/hero.png'
    or hero_image_alt is distinct from $alt_chiron_synastry$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_chiron_synastry$
  );

update public.posts
set
  hero_image_url = '/blog/compatibility-score-math-95-percent-match/hero.png',
  hero_image_alt = $alt_compat_score_math$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_compat_score_math$
where slug = 'compatibility-score-math-95-percent-match'
  and (
    hero_image_url is distinct from '/blog/compatibility-score-math-95-percent-match/hero.png'
    or hero_image_alt is distinct from $alt_compat_score_math$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_compat_score_math$
  );