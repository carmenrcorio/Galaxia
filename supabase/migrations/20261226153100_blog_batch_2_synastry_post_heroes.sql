-- Hero images for batch 2 synastry communication guides (title-on-navy PNGs).
-- Idempotent. Sets only hero_image_url and hero_image_alt.
-- PNGs live at apps/web/public/blog/<slug>/hero.png (1600x840).

update public.posts
set
  hero_image_url = '/blog/mercury-synastry/hero.png',
  hero_image_alt = $alt_mercury_synastry$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_mercury_synastry$
where slug = 'mercury-synastry'
  and (
    hero_image_url is distinct from '/blog/mercury-synastry/hero.png'
    or hero_image_alt is distinct from $alt_mercury_synastry$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_mercury_synastry$
  );

update public.posts
set
  hero_image_url = '/blog/mars-synastry-conflict/hero.png',
  hero_image_alt = $alt_mars_synastry_conflict$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_mars_synastry_conflict$
where slug = 'mars-synastry-conflict'
  and (
    hero_image_url is distinct from '/blog/mars-synastry-conflict/hero.png'
    or hero_image_alt is distinct from $alt_mars_synastry_conflict$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_mars_synastry_conflict$
  );