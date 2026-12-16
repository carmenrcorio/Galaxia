-- Jupiter retrograde in Leo (relationships). Unpublished draft only.
-- Idempotent: re-run updates the row only while it is still a draft.

insert into public.posts (
  slug,
  title,
  dek,
  category,
  body,
  hero_image_url,
  hero_image_alt,
  figure_image_url,
  figure_image_alt,
  figure_caption,
  figure_long_description,
  figure_after_heading,
  status,
  read_time_minutes,
  byline,
  published_at,
  is_timely,
  expires_at,
  related_slugs,
  about_galaxia
)
values (
  'jupiter-retrograde-leo-2026-relationships',
  $title$Jupiter Retrograde in Leo: What It Means for Relationships$title$,
  $dek$Jupiter turned retrograde in Leo on December 12, 2026. For the next four months, it asks you to audit your generosity, your identity and the way you show up for the people closest to you.$dek$,
  'guides',
  $body$Jupiter stationed retrograde at 27° Leo on December 12, 2026. It stays retrograde until April 2027, when it turns direct again in Leo.

This is not the kind of retrograde that breaks things. Jupiter retrogrades are quieter: a four-month inward turn where the planet of growth, faith and abundance asks you to review what you have been expanding, and whether the expansion was real.

In Leo, that review centers on identity, self-expression and generosity, especially in your closest relationships. Here is what that looks like, and what you can do about it.

## What Jupiter in Leo does when it is direct

Jupiter entered Leo in 2026 and brought warmth with it. Leo is the sign of the heart, of creative self-expression, of showing up fully as yourself in the room. Jupiter amplifies whatever sign it is in, so Jupiter in Leo is bold, warm and generous: the person who makes everyone feel like the center of attention.

In relationships, this transit encourages you to show up bigger. To be the partner, friend, parent or sibling who leads with warmth and openness. To stop shrinking.

The shadow side is that Jupiter in Leo can also inflate the performance of generosity without the substance. Picking up the check every time is not generous if it is how you avoid vulnerability. Being “the easy one” is not ease if it is actually avoidance.

## What changes when Jupiter goes retrograde

When a planet retrogrades, it does not reverse its energy. It turns that energy inward. Jupiter retrograde in Leo does not take away warmth. It asks you to audit it.

The core question of this retrograde is simple: where have you been genuinely generous in your relationships, and where have you been performing a version of yourself that earns applause instead of intimacy?

It tends to show up in three ways.

**The generosity audit.** Jupiter in Leo direct makes you want to give time, energy, attention and affection. Retrograde asks whether the giving is mutual, sustainable and honest. Some people will realize they have been over-giving to avoid having needs. Others will realize they have been receiving without reciprocating.

**The identity review.** Leo is the sign of “I am.” Jupiter retrograde here asks who you are in this relationship when you stop performing. Not the role you play, but the person you are when no one is watching. If that person does not match who you have been showing up as, the gap will become uncomfortable.

**The confidence recalibration.** Jupiter in Leo direct is confident. Retrograde can dip that confidence, not into insecurity, but into honest self-examination. You might question choices you made when you were feeling expansive. That is not regression. It is Jupiter doing its job.

## The timing matters: Saturn and Neptune turned direct the same week

Jupiter did not turn retrograde in a vacuum. It stationed retrograde on December 12, two days after Saturn turned direct at 7° Aries and on the same day Neptune turned direct at 1° Aries.

Three planets changed direction within 48 hours. That is rare, and it matters.

**Saturn direct in Aries** means commitment conversations are live again. After months of retrograde motion, Saturn in Aries is done with extensions. If there is a decision you have been deferring in a relationship, such as a boundary to set, a promise to make or revoke, or an accountability conversation, the deferral is over.

**Neptune direct in Aries** means the fog can lift. Neptune retrograde can coincide with idealization or avoidance of hard truths. Direct motion brings clarity, not always comfortable, but honest. What you were romanticizing becomes what it actually is.

**Jupiter retrograde in Leo** means your sense of identity and what you deserve is now the variable. Saturn and Neptune are moving forward. The structure and the vision are both live. Who you are inside those structures is what is being reconsidered.

The practical effect is a season where you may know what needs to happen in your relationships, but feel less sure who you are inside the conversation.

## How this plays out by relationship type

**Romantic partnerships.** The question is not whether the relationship is good or bad. It is whether you have been showing up as yourself or as the version of yourself that keeps the peace. Jupiter retrograde in Leo tends to surface the gap between who you are at home and who you are when no one is watching. If there is a difference, the next four months can make it uncomfortable enough to close.

**Close friendships.** Jupiter in Leo direct is the friend who is always “on”: always available, always generous, always making it easy. Retrograde asks whether that ease is genuine or whether it is the price of admission. Some friendships will deepen as honesty replaces performance. Others will quietly thin out as the performance stops being sustainable.

**Family dynamics.** Leo rules the heart and creative expression, but in families it often shows up as roles: the responsible one, the fun one, the peacekeeper. Jupiter retrograde asks whether the role you play in your family is the person you actually are, or a character you learned to play for applause or safety.

**Work relationships.** If you lead with charisma or generosity at work, this retrograde may raise the question of whether your professional warmth is genuine or strategic. That is not a judgment, just an awareness.

## What to do during Jupiter retrograde in Leo

This retrograde runs into April 2027. Here is how to work with it rather than against it.

**Let the review happen.** The instinct during any retrograde is to push through and force clarity. Jupiter retrograde in Leo works better when you let the discomfort sit. The pattern you have outgrown will become obvious on its own timeline. You do not need to rush the naming.

**Watch the performance.** Notice the moments when you catch yourself performing a version of yourself in a relationship: the easy partner, the low-maintenance friend, the parent who never loses their composure. Notice what is underneath the performance, not to judge it, but to see it.

**Have the conversation at the speed of trust, not urgency.** Saturn direct wants action. Jupiter retrograde wants reflection. The move is to stay honest without rushing to conclusions. Name what is true. Then wait for the full picture before you renegotiate.

**Find where 27° Leo falls in your chart.** Jupiter retrograde is felt most in the house that contains 27° Leo in your birth chart. If it is your 7th house, partnerships are the arena. In the 4th house, it is family. In the 10th house, it is your public persona and how it differs from who you are at home. The house tells you where the generosity audit is happening.$body$,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  'draft',
  6,
  'By Galaxia',
  null,
  true,
  date '2027-04-14',
  array['uranus-retrograde-gemini-2026-relationships', 'mercury-retrograde-relationships-2026', 'venus-retrograde-2026-relationships']::text[],
  false
)
on conflict (slug) do update set
  title = excluded.title,
  dek = excluded.dek,
  category = excluded.category,
  body = excluded.body,
  hero_image_url = excluded.hero_image_url,
  hero_image_alt = excluded.hero_image_alt,
  figure_image_url = excluded.figure_image_url,
  figure_image_alt = excluded.figure_image_alt,
  figure_caption = excluded.figure_caption,
  figure_long_description = excluded.figure_long_description,
  figure_after_heading = excluded.figure_after_heading,
  status = excluded.status,
  read_time_minutes = excluded.read_time_minutes,
  byline = excluded.byline,
  published_at = excluded.published_at,
  is_timely = excluded.is_timely,
  expires_at = excluded.expires_at,
  related_slugs = excluded.related_slugs,
  about_galaxia = excluded.about_galaxia,
  updated_at = now()
where public.posts.status <> 'published';