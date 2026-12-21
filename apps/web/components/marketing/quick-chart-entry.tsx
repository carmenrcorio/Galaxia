"use client";

/**
 * Slim Quick Chart entry on the marketing hero. Name + month/day/year only;
 * no BirthFields, no place search. Computes via POST /api/quick-chart and
 * reveals Sun/Moon inline, followed by compact next steps.
 *
 * NatalSignReveal and the result actions load only after a successful submit.
 * Date selects come from birth-date-selects (month/day/year only, no astro import).
 */

import type { NatalChart } from "@galaxia/astro";
import dynamic from "next/dynamic";
import { useState, type FormEvent } from "react";
import { BirthDateSelects } from "../birth-date-selects";
import { Spinner } from "../spinner";

const NatalSignReveal = dynamic(() =>
  import("../natal-sign-reveal").then((mod) => mod.NatalSignReveal)
);
const QuickChartResultActions = dynamic(() =>
  import("./quick-chart-result-actions").then((mod) => mod.QuickChartResultActions)
);

type RevealResult = {
  chart: NatalChart;
  displayDate: string;
  birthPlace: string | null;
  birthDate: string;
};

export function QuickChartEntry() {
  const [name, setName] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [year, setYear] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RevealResult | null>(null);

  function fullChartHrefFor(m: number, d: number, y: number, displayName: string): string {
    const params = new URLSearchParams({
      pr: "date",
      m: String(m),
      d: String(d),
      y: String(y),
    });
    if (displayName) params.set("name", displayName);
    return `/chart?${params.toString()}`;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const m = Number(month);
    const d = Number(day);
    const y = Number(year);
    if (!m || !d || !y) {
      setError("Add a month, day, and year to see the chart.");
      return;
    }
    if (d > new Date(y, m, 0).getDate()) {
      setError("That day is not in the month you picked.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/quick-chart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { precision: "date", month: m, day: d, year: y },
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        setError(typeof body.error === "string" ? body.error : "Could not compute that chart.");
        return;
      }
      setResult({
        chart: body.chart,
        displayDate: body.displayDate,
        birthPlace: body.birthPlace ?? null,
        birthDate: body.birthDate,
      });
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function tryAnother() {
    setResult(null);
    setError(null);
  }

  const trimmedName = name.trim();
  const chartData =
    result && month && day && year
      ? {
          precision: "date" as const,
          month: Number(month),
          day: Number(day),
          year: Number(year),
        }
      : undefined;
  const fullChartHref =
    chartData
      ? fullChartHrefFor(chartData.month, chartData.day, chartData.year, trimmedName)
      : undefined;

  return (
    <div className="quick-chart-entry glass-card fade-in fade-in-delay-3">
            <div className="quick-chart-entry-copy">
        <span className="eyebrow">Try it free</span>
        <h2 className="quick-chart-entry-h">See how someone you love is built.</h2>
        <p className="quick-chart-entry-lede helper-text helper-text--soft">
          Enter a name and birthday. No signup. Not a daily horoscope.
        </p>
      </div>

      {result ? (
        <div className="quick-chart-entry-result">
          <NatalSignReveal
            chart={result.chart}
            displayDate={result.displayDate}
            birthPlace={result.birthPlace}
            name={trimmedName || undefined}
            birthDate={result.birthDate}
            birthPrecision="date"
            signupHref="/pricing"
            className="quick-chart-entry-reveal"
          />
          {chartData && fullChartHref ? (
            <QuickChartResultActions
              chartData={chartData}
              name={trimmedName || undefined}
              fullChartHref={fullChartHref}
            />
          ) : null}
          <button type="button" className="pill-link quick-chart-entry-again" onClick={tryAnother}>
                        Try another birthday
          </button>
        </div>
      ) : (
        <form className="quick-chart-entry-form" onSubmit={onSubmit} noValidate>
          <input
            className="field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Their name (optional)"
            autoComplete="off"
            aria-label="Name (optional)"
            disabled={loading}
          />
          <BirthDateSelects
            className="quick-chart-entry-dates"
            showLabel={false}
            required
            disabled={loading}
            idPrefix="hero-quick-chart"
            month={month ? Number(month) : undefined}
            day={day ? Number(day) : undefined}
            year={year ? Number(year) : undefined}
            onMonthChange={(m) => setMonth(m != null ? String(m) : "")}
            onDayChange={(d) => setDay(d != null ? String(d) : "")}
            onYearChange={(y) => setYear(y != null ? String(y) : "")}
          />
          <button type="submit" className="btn-primary" disabled={loading} style={{ gap: 8 }}>
            {loading ? <Spinner size={13} color="#1a1206" /> : null}
                        {loading ? "Computing…" : "See the chart"}
          </button>
          {error ? <p className="error quick-chart-entry-error">{error}</p> : null}
        </form>
      )}
    </div>
  );
}
