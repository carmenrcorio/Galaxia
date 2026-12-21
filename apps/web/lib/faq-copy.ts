/**
 * Homepage FAQ copy (plain text). FAQPage JSON-LD and the visible accordion
 * both read from here so crawler-facing answers match what users see.
 * FOUNDER-REVIEW on every user-visible string.
 */

export type FaqItem = { question: string; answer: string };

export const HOMEPAGE_FAQ_ITEMS: FaqItem[] = [
  {
    question: "Do I need everyone's exact birth time?",
    answer:
      "No. And that's the point. An exact time unlocks the deepest detail (houses, your rising sign, the precise Moon). But the signs, the compatibility reads, and the entire generational layer work from just a birth date: often just a year. Add the people you have, at whatever detail you have. The grandmother you only know a birth year for still belongs in your sky.",
  },
  {
    question: "Is this actually private?",
    answer:
      "Completely. The notes you keep about someone are yours alone: never shared, never shown to them, never fed into a conversation they can see. Anything about your children stays private to you. The people in here are the ones you love most; we treat that the way it deserves.",
  },
  {
    question: "Is it real astrology, or AI making things up?",
    answer:
      "Real. Every chart is computed from precise astronomical data: the actual positions of the planets at the moment someone was born. Vela, the guide, only ever interprets what's real. She never invents a placement.",
  },
  {
    question: "Who is Galaxia for?",
    answer:
      "Anyone who wants to understand the people already in their life: a partner, kids, parents, siblings, the friends who became family, the ones who came before. It's not for swiping on strangers, and it's not a daily horoscope. It's for tending the bonds that actually make a life.",
  },
  {
    question: "When can I use it?",
    answer: "Available now on the web: no downloads, nothing to install. Sign up and you're in.",
  },
];