"use client";

/**
 * Quick Chart (/chart) — public, no login required.
 *
 * Top-of-funnel acquisition + in-product utility: a real computed natal chart
 * from @galaxia/astro, computed server-side via POST /api/quick-chart. Nothing
 * is stored unless the visitor explicitly saves. Logged-out viewers click
 * "Save to your galaxy" (signup + welcome prefill). Signed-in viewers add the
 * person to their constellation and open that profile. The name field is
 * local-only — never sent into the shareable URL.
 */

import {
  type NatalChart,
  type BirthFormInput,
  bodyDomain,
  interpretPlacement,
  type BodyKey,
  type SignKey,
  bodyDisplayName,
} from "@galaxia/astro";
import { isMinorForSafety, placementAnchorId } from "@galaxia/core";
import { track } from "@vercel/analytics/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  METHODOLOGY_FORM_LINK_BEFORE,
  METHODOLOGY_FORM_LINK_LABEL,
} from "../../lib/methodology-copy";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { BirthDateSelects } from "../../components/birth-date-selects";
import { BASE_BIRTH_INPUT } from "../../components/birth-fields";
import { FUNNEL_EVENTS } from "../../lib/funnel-analytics";
import { ChartLeadCapture } from "../../components/chart-lead-capture";
import { ChartSharpenPanel, chartNeedsSharpen } from "../../components/chart-sharpen-panel";
import { FormPrivacyReassurance } from "../../components/form-privacy-reassurance";
import { ChartImageExport, chartExportFilename } from "../../components/chart-image-export";
import { ChartPdfExport } from "../../components/chart-pdf-export";
import { ChartWheel } from "../../components/chart-wheel";
import { RelatedLinks } from "../../components/marketing/related-links";
import { NatalSignReveal } from "../../components/natal-sign-reveal";
import { SignMetadataCards } from "../../components/sign-metadata-cards";
import { HousesUnavailableCard } from "../../components/houses-unavailable-card";
import { QuickChartShell } from "../../components/quick-chart-shell";
import { SaveToGalaxyButton } from "../../components/save-to-galaxy-button";
import { ShareLinkButton } from "../../components/share-link-button";
import { SingleChartGenerationalSummary } from "../../components/single-chart-generational-summary";
import { RetrogradeBadge } from "../../components/retrograde-badge";
import { Spinner } from "../../components/spinner";
import { BODY_GLYPH, signElement } from "../../lib/design";
import { RELATED_LINKS, CHART_MODE_COMPARE } from "../../lib/nav-links";
import {
  birthQueryToSearchParams,
  buildComparePrefillHref,
  chartCompareCtaHeadline,
  CHART_COMPARE_CTA_LABEL,
  decodeBirthQuery,
  stashComparePrefillName,
} from "../../lib/quick-chart";
import { useViewer } from "../../lib/use-viewer";

const LazyBirthFields = dynamic(
  () => import("../../components/birth-fields").then((mod) => mod.BirthFields),
  { ssr: false, loading: () => <p className="muted" style={{ fontSize: ".82rem", margin: 0 }}>Loading birth fields…</p> }
);

interface QuickResult {
  chart: NatalChart;
  displayDate: string;
  birthPlace: string | null;
  birthDate: string;
}

export default function QuickChartPage() {
  const viewer = useViewer();
  const [input, setInput] = useState<BirthFormInput>(BASE_BIRTH_INPUT);
  const [name, setName] = useState("");
  const [usingMyChart, setUsingMyChart] = useState(false);
  const [result, setResult] = useState<QuickResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [fromShareLink, setFromShareLink] = useState(false);
  const [showAdvancedBirth, setShowAdvancedBirth] = useState(false);
  const [sharpenDismissed, setSharpenDismissed] = useState(false);
  const [, startInputTransition] = useTransition();
  const funnelStarted = useRef(false);

  function noteChartInteraction() {
    if (funnelStarted.current) return;
    funnelStarted.current = true;
    track(FUNNEL_EVENTS.chartFirstInteraction, { page: "chart" });
  }

  function setInputTransition(next: BirthFormInput) {
    noteChartInteraction();
    startInputTransition(() => setInput(next));
  }

  // Offer the logged-in user their own birth data as a pre-fill for the single
  // chart, mirroring how /chart/compare pre-fills Person A. Only a suggestion —
  // it fills the same BirthFields the anonymous flow uses; nothing auto-runs.
  const canUseMyChart = !!viewer.selfInput && !fromShareLink && !result;
  function useMyChart() {
    if (!viewer.selfInput) return;
    setInput(viewer.selfInput);
    setName(viewer.selfName || "You");
    setUsingMyChart(true);
  }

  // URL hand-off: birth params auto-run the chart. Optional `name` is local
  // display state only — never written into share URLs or share snapshots, and
  // stripped from the address bar when the chart URL is normalized (birth
  // query params only; see birthQueryToSearchParams).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nameParam = params.get("name")?.trim();
    if (nameParam) setName(nameParam);

    const decoded = decodeBirthQuery(params);
    if (!decoded) return;
    setInput(decoded);
    // Landing mini-form carries optional name; birth-only URLs keep the
    // quieter "shared link" framing.
    if (!nameParam) setFromShareLink(true);
    // updateUrl: true rewrites to birth params only (drops name from the bar).
    void runChart(decoded, { updateUrl: true });
  }, []);

  // Same-tab handoff to /chart/compare. Name stays out of the URL.
  useEffect(() => {
    if (result) stashComparePrefillName(name);
  }, [result, name]);

  // Wheel glyph card link. The full placement list is collapsed by default
  // here, so the row has to be revealed before there is anything to scroll to.
  const revealPlacementRow = useCallback((body: string) => {
    setExpanded(true);
    window.setTimeout(() => {
      document.getElementById(placementAnchorId(body))?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }, []);

  async function runChart(birthInput: BirthFormInput, opts: { updateUrl: boolean } = { updateUrl: true }) {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/quick-chart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: birthInput })
      });
      const body = await res.json();
      if (!res.ok) { setError(body.error ?? "Could not compute that chart."); return; }
      setResult(body);
      track(FUNNEL_EVENTS.chartCompleted, { page: "chart" });
      if (opts.updateUrl) {
        const qs = birthQueryToSearchParams(birthInput).toString();
        window.history.replaceState(null, "", `/chart?${qs}`);
      }
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function createShareUrl({ expiresInDays }: { expiresInDays: number | null }): Promise<string> {
    if (!result) throw new Error("Compute a chart before sharing.");
    // HARD BOUNDARY: single-chart shares are nameless. `name` may be in local
    // state (including via ?name= from the landing mini-form) but must never
    // enter the persisted snapshot or the copied URL.
    const res = await fetch("/api/quick-share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "single",
        expiresInDays,
        payload: {
          displayDate: result.displayDate,
          birthPlace: result.birthPlace,
          chart: result.chart,
          giftBirth: input,
        },
      }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Could not create share link.");
    // Token URL only — no name, birth date, time, or coordinates.
    return `${window.location.origin}/s/${body.token as string}`;
  }

  const title = fromShareLink
    ? "A birth chart"
    : viewer.userId
      ? "See anyone's real chart."
      : "See anyone's real chart, free.";

  // birthDate is on the result — gate Venus for real (adults keep adult copy).
  const chartMinorSafe = result
    ? isMinorForSafety({
        isMinor: false,
        birthDate: result.birthDate,
        birthPrecision: input.precision,
      })
    : false;

  return (
    <QuickChartShell eyebrow="Quick Chart" title={title} authed={!!viewer.userId}>
      <p className="lede" style={{ marginBottom: 20 }}>
        Enter a birth date (and time and city, if known) for a real computed natal chart. Big Three, placements, and the wheel. Nothing is saved unless you choose to.
      </p>

      {!result ? (
        <>
          {/* Mode: a solo chart has no romantic/platonic dimension, so that
              choice only ever appears after picking Compatibility, on
              /chart/compare itself — not here. */}
          <section className="glass-card fade-in" style={{ marginBottom: 16 }}>
            <p className="eyebrow" style={{ marginBottom: 8 }}>What do you want to see?</p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button type="button" className="pill-link" aria-pressed style={{ fontSize: ".82rem", padding: "8px 16px", borderColor: "rgba(230,174,108,.5)", color: "var(--gold)" }}>
                Single chart
              </button>
              <Link href={CHART_MODE_COMPARE.href as never} className="pill-link" style={{ fontSize: ".82rem", padding: "8px 16px" }}>
                {CHART_MODE_COMPARE.label}
              </Link>
            </div>
          </section>

          <section className="glass-card fade-in" style={{ display: "grid", gap: 12 }}>
            {canUseMyChart ? (
              usingMyChart ? (
                <div style={{ padding: "10px 12px", borderRadius: 12, background: "rgba(111,177,184,.08)", border: "1px solid rgba(111,177,184,.25)" }}>
                  <p style={{ color: "var(--teal)", fontSize: ".82rem", fontWeight: 600, margin: "0 0 4px" }}>✓ Using your own birth data</p>
                  <button type="button" className="pill-link" style={{ fontSize: ".72rem", padding: "2px 10px" }} onClick={() => { setUsingMyChart(false); setInput(BASE_BIRTH_INPUT); setName(""); }}>Not you? Enter someone else</button>
                </div>
              ) : (
                <button type="button" className="pill-link" onClick={useMyChart} style={{ fontSize: ".8rem", justifySelf: "start" }}>
                  ✦ Use my birth data
                </button>
              )
            ) : null}
            <div>
              <input
                className="field"
                value={name}
                onChange={(e) => { noteChartInteraction(); setName(e.target.value); }}
                placeholder="Name (optional)"
                style={{ borderRadius: 14 }}
              />
              <p className="helper-text" style={{ margin: "6px 0 0" }}>
                Shown only to you. Never saved or shared.
              </p>
            </div>
            <p className="eyebrow" style={{ margin: 0 }}>Step 1 of 3</p>
            <BirthDateSelects
              idPrefix="quick-chart"
              month={input.month}
              day={input.day}
              year={input.year}
              onMonthChange={(month) => setInputTransition({ ...input, precision: "date", month })}
              onDayChange={(day) => setInputTransition({ ...input, precision: "date", day })}
              onYearChange={(year) => setInputTransition({ ...input, precision: "date", year })}
            />
            <FormPrivacyReassurance />
            <p className="helper-text helper-text--soft" style={{ margin: 0 }}>
              {METHODOLOGY_FORM_LINK_BEFORE}
              <Link href="/methodology">{METHODOLOGY_FORM_LINK_LABEL}</Link>.
            </p>
            <details open={showAdvancedBirth} onToggle={(e) => setShowAdvancedBirth((e.target as HTMLDetailsElement).open)}>
              <summary className="helper-text" style={{ cursor: "pointer" }}>
                Year only, exact time, or city now
              </summary>
              <div style={{ marginTop: 10 }}>
                {showAdvancedBirth ? (
                  <LazyBirthFields input={input} onChange={setInputTransition} showWhyTime showWhyPlace />
                ) : null}
              </div>
            </details>
            <button className="btn-primary" onClick={() => runChart(input)} disabled={loading} style={{ gap: 8, justifySelf: "start" }}>
              {loading && <Spinner size={13} color="#1a1206" />}
              {loading ? "Computing…" : "See the chart"}
            </button>
            {error ? <p className="error" style={{ fontSize: ".84rem" }}>{error}</p> : null}
          </section>
        </>
      ) : (
        <>
                    <ChartImageExport filename={chartExportFilename(name, "natal-chart.png")} label="Share chart image">
            <section className="glass-card fade-in chart-identity-unit">
              <NatalSignReveal
                chart={result.chart}
                displayDate={result.displayDate}
                birthPlace={result.birthPlace}
                name={name || undefined}
                birthDate={result.birthDate}
                birthPrecision={input.precision}
                className="natal-sign-reveal--embedded"
              />

              {result.chart.cusps ? (
                <div className="chart-identity-unit__wheel">
                  <ChartWheel
                    chart={result.chart}
                    exportSafe
                    planetTooltips={{ minorSafe: chartMinorSafe, onSeeFullReading: revealPlacementRow }}
                  />
                </div>
              ) : null}
              <HousesUnavailableCard
                hasHouses={Boolean(result.chart.cusps && result.chart.cusps.length === 12)}
                precision={result.chart.precision}
                className="chart-identity-unit__empty"
                style={{ padding: "12px 0 0", marginTop: 4 }}
              />
            </section>

            <SignMetadataCards chart={result.chart} />
          </ChartImageExport>

          <section className="glass-card fade-in fade-in-delay-1" style={{ marginTop: 16, textAlign: "center", display: "grid", gap: 12 }}>
            {/* FOUNDER-REVIEW: post-generation compare bridge. Save stays the primary gold CTA. */}
            <p style={{ fontFamily: "var(--serif)", fontSize: "1.15rem", color: "var(--cream)", margin: 0, lineHeight: 1.4 }}>
              {chartCompareCtaHeadline(name)}
            </p>
            <Link
              href={buildComparePrefillHref(input) as never}
              className="pill-link pill-link--teal"
              style={{ fontSize: ".95rem", padding: "12px 24px", justifySelf: "center" }}
              onClick={() => stashComparePrefillName(name)}
            >
              {CHART_COMPARE_CTA_LABEL}
            </Link>
          </section>

          {!viewer.loading && !viewer.userId ? <ChartLeadCapture chartData={input} source="chart" /> : null}

          {!sharpenDismissed && chartNeedsSharpen(input) ? (
            <>
              <ChartSharpenPanel
                input={input}
                onChange={setInput}
                applying={loading}
                onApply={(next) => {
                  void runChart(next);
                }}
              />
              <button type="button" className="pill-link" style={{ fontSize: ".78rem", marginTop: 8 }} onClick={() => setSharpenDismissed(true)}>
                Skip sharpening for now
              </button>
            </>
          ) : null}

          <section className="glass-card fade-in fade-in-delay-1" style={{ marginTop: 16 }}>
            <button className="pill-link" onClick={() => setExpanded((e) => !e)} style={{ fontSize: ".82rem", marginBottom: expanded ? 12 : 0 }}>
              {expanded ? "▼ Hide full chart" : "▶ See full chart"}
            </button>
            {expanded ? (
              <div style={{ display: "grid", gap: 8 }}>
                {result.chart.placements.map((p) => {
                  if (p.confident === false) return (
                    <div key={p.body} id={placementAnchorId(p.body)} style={{ display: "flex", gap: 10, alignItems: "center", opacity: .6, padding: "6px 0", scrollMarginTop: 92 }}>
                      <span style={{ width: 20, textAlign: "center" }}>{BODY_GLYPH[p.body] ?? p.body[0]}</span>
                      <span className="muted" style={{ fontSize: ".82rem" }}>{bodyDisplayName(p.body)}: sign uncertain, add a birth date to settle it</span>
                    </div>
                  );
                  const reading = interpretPlacement(p.body as BodyKey, p.sign as SignKey, { minorSafe: chartMinorSafe });
                  return (
                    <div key={p.body} id={placementAnchorId(p.body)} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "6px 0", borderBottom: "1px solid rgba(183,154,216,.08)", scrollMarginTop: 92 }}>
                      <span style={{ width: 20, textAlign: "center", flexShrink: 0, color: `var(--${signElement(p.sign)})` }}>{BODY_GLYPH[p.body] ?? p.body[0]}</span>
                      <div>
                        <div style={{ fontSize: ".58rem", fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--mist2)" }}>{bodyDomain(p.body as BodyKey, { minorSafe: chartMinorSafe })}</div>
                        <div style={{ fontSize: ".86rem", color: "var(--cream)", fontWeight: 600 }}>
                          {bodyDisplayName(p.body)} in {p.sign}
                          <RetrogradeBadge retro={p.retro} />
                        </div>
                        <div className="muted" style={{ fontSize: ".78rem", fontStyle: "italic" }}>{reading.short}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </section>

          <SingleChartGenerationalSummary chart={result.chart} />

          <section className="glass-card fade-in fade-in-delay-2" style={{ marginTop: 16, textAlign: "center", display: "grid", gap: 12 }}>
            <SaveToGalaxyButton birthInput={input} defaultName={name || undefined} />
            {/* Paid perk: only a real subscriber/trialing user sees this. The
                share link below stays free for everyone (acquisition funnel). */}
            {viewer.isSubscriber ? (
              <ChartPdfExport
                chart={result.chart}
                name={name || undefined}
                displayDate={result.displayDate}
                birthPlace={result.birthPlace}
                minorSafe={chartMinorSafe}
              />
            ) : null}
            <ShareLinkButton createShareUrl={createShareUrl} variant="gift" />
            <button type="button" className="pill-link" onClick={() => { setResult(null); setFromShareLink(false); setUsingMyChart(false); }}>
              Try another chart
            </button>
          </section>
        </>
      )}

      <RelatedLinks
        bare
        heading="Keep reading"
        links={RELATED_LINKS.chart}
      />
    </QuickChartShell>
  );
}
