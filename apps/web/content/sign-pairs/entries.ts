import type { SignPairEntryRecord } from "../../lib/sign-pairs/types";

/**
 * Sign-pair reading copy. Only rows with `approved: true` render on the site.
 * Updated by `pnpm readings:apply docs/readings-review/sign-pairs-batch-NN.md`.
 */
export const SIGN_PAIR_ENTRIES: SignPairEntryRecord = {
  "virgo-capricorn:love": {
    approved: true,
    looksLike:
      "Quiet, steady and practical. You show love by handling things well for each other, and neither of you needs big declarations to feel committed.",
    flows: "You share standards and a sense of responsibility, so plans get made and kept. Trust builds slowly and then holds.",
    catches:
      "Both of you can mistake efficiency for intimacy. Feelings may go unsaid because there is always a task in front of you.",
    tryTonight: "Say one warm thing out loud that is not about the schedule.",
  },
  "virgo-capricorn:friendship": {
    approved: true,
    looksLike:
      "The friend who actually shows up, with a plan, on time. Time together is comfortable, useful and low drama.",
    flows: "You trade help easily and respect each other's reliability.",
    catches: "The friendship can become a working relationship. You might go months only talking logistics.",
    tryTonight: "Plan something with no purpose, and let it be a little inefficient.",
  },
  "virgo-capricorn:family": {
    approved: true,
    looksLike: "A dependable pairing. Each of you tends to take responsibility for the household in your own way.",
    flows: "Roles are clear and chores get done without a fight.",
    catches: "Both can be critical, and each can hear the other's advice as a verdict.",
    tryTonight:
      "Before offering a fix, ask, \u201cDo you want help, or do you want me to listen?\u201d",
  },
  "virgo-capricorn:work": {
    approved: true,
    looksLike:
      "A strong operating pair. One tends to see the big structure and the other the details that make it hold.",
    flows: "Standards align, deadlines are respected and little gets dropped.",
    catches: "Shared perfectionism can slow decisions, and neither of you may say when you are overloaded.",
    tryTonight: "Agree on one thing that is good enough and ship it.",
  },
  "virgo-capricorn:friction": {
    approved: true,
    looksLike:
      "Cold, correct and unspoken. Conflict tends to show up as quiet withdrawal or a precise list of what went wrong.",
    flows: "You are both direct about facts, which makes a real disagreement easier to define.",
    catches: "Criticism lands hard and apologies come slowly because each of you wants to be right and correct.",
    tryTonight: "Start the next hard conversation with what you appreciate, then the problem.",
  },
};