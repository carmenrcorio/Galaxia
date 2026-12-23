-- Replace clip-art hero alts after regenerating PNGs (title-on-navy style).
-- hero_image_url paths are unchanged from 20261223140630_blog_house_overlay_post_heroes.sql.
-- Idempotent. Sets only hero_image_alt.

update public.posts
set
  hero_image_alt = $alt_fourth_house_synastry_overlays$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_fourth_house_synastry_overlays$
where slug = 'fourth-house-synastry-overlays'
  and hero_image_alt is distinct from $alt_fourth_house_synastry_overlays$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_fourth_house_synastry_overlays$;

update public.posts
set
  hero_image_alt = $alt_eighth_house_synastry_overlays$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_eighth_house_synastry_overlays$
where slug = 'eighth-house-synastry-overlays'
  and hero_image_alt is distinct from $alt_eighth_house_synastry_overlays$Decorative header: cream serif post title on a navy starfield with a small gold constellation and galaxiamea.com wordmark.$alt_eighth_house_synastry_overlays$;