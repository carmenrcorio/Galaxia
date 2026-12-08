/**
 * Vercel Analytics custom events for the public acquisition funnel.
 * Names are stable dashboard keys — change only with a migration note.
 */

export const FUNNEL_EVENTS = {
  chartFirstInteraction: "chart_first_interaction",
  chartCompleted: "chart_completed",
  blogChartPromptShown: "blog_chart_prompt_shown",
  blogChartSubmitted: "blog_chart_submitted"
} as const;

export type FunnelEvent = (typeof FUNNEL_EVENTS)[keyof typeof FUNNEL_EVENTS];