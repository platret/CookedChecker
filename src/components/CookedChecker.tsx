"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { computeDoom, doomHue, getVerdict } from "@/lib/doom";
import Embers from "./Embers";

// Smoothly counts a displayed number toward its target. Pure eye candy.
function useCountUp(target: number, duration = 650): number {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const start = fromRef.current;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = start + (target - start) * eased;
      setValue(current);
      fromRef.current = current;
      if (p < 1) raf = requestAnimationFrame(step);
      else fromRef.current = target;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

function vibesLabel(v: number): string {
  if (v <= 15) return "MONK MODE";
  if (v <= 35) return "LOCKED IN";
  if (v <= 55) return "VAGUELY TRYING";
  if (v <= 72) return "DOOMSCROLLING";
  if (v <= 88) return "ZERO MOTIVATION";
  return "TERMINALLY ONLINE";
}

interface Preset {
  label: string;
  days: number;
  pages: number;
  vibes: number;
}

const PRESETS: Preset[] = [
  { label: "the night before", days: 1, pages: 140, vibes: 78 },
  { label: "reading week", days: 7, pages: 90, vibes: 45 },
  { label: "actually prepared", days: 21, pages: 60, vibes: 18 },
  { label: "what's an exam", days: 0, pages: 200, vibes: 95 },
];

export default function CookedChecker() {
  const [days, setDays] = useState(5);
  const [pages, setPages] = useState(80);
  const [vibes, setVibes] = useState(55);
  const [copied, setCopied] = useState(false);

  const doom = useMemo(
    () => computeDoom({ days, pages, vibes }),
    [days, pages, vibes],
  );
  const verdict = useMemo(() => getVerdict(doom), [doom]);
  const hue = doomHue(doom);

  const shown = useCountUp(doom);
  const shownRounded = Math.round(shown);

  // Drive the global heat color from the live doom score.
  const heatStyle = {
    "--heat": hue,
    "--glow": `hsl(${hue} 92% 60%)`,
  } as CSSProperties;

  const clampDays = (n: number) => Math.min(365, Math.max(0, n));
  const clampPages = (n: number) => Math.min(9999, Math.max(0, n));

  const applyPreset = useCallback((p: Preset) => {
    setDays(p.days);
    setPages(p.pages);
    setVibes(p.vibes);
  }, []);

  const copeText = useMemo(
    () =>
      `I'm ${doom}% cooked for this exam. "${verdict.title}" ${verdict.emoji}\n` +
      `${days} days · ${pages} pages · vibes: ${vibesLabel(vibes).toLowerCase()}\n` +
      `— diagnosed by How Cooked Am I?`,
    [doom, verdict, days, pages, vibes],
  );

  const share = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(copeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked — no-op */
    }
  }, [copeText]);

  // --- Circular gauge geometry (270° sweep, gap at the bottom) ---
  const R = 100;
  const C = 2 * Math.PI * R;
  const ARC = 0.75 * C; // visible 270°
  const progress = (shownRounded / 100) * ARC;

  return (
    <main
      style={heatStyle}
      className="grain scanlines relative min-h-screen w-full overflow-hidden"
    >
      {/* Heat-reactive background field */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-[background] duration-700"
        style={{
          background: `
            radial-gradient(120% 80% at 78% 8%, hsl(${hue} 85% 16% / 0.55), transparent 60%),
            radial-gradient(90% 70% at 12% 100%, hsl(${hue} 80% 14% / 0.45), transparent 55%),
            linear-gradient(180deg, var(--bg) 0%, var(--bg-2) 100%)`,
        }}
      />
      <Embers intensity={doom} />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-5 py-8 sm:px-8 lg:py-12">
        {/* Masthead */}
        <header className="reveal flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{
                background: "var(--glow)",
                boxShadow: "0 0 12px var(--glow)",
                animation: "pulse-glow 1.6s ease-in-out infinite",
              }}
            />
            <span className="text-[11px] uppercase tracking-[0.32em] text-[var(--ink-dim)]">
              Exam Doom Diagnostic
            </span>
          </div>
          <span className="text-[11px] uppercase tracking-[0.32em] text-[var(--ink-dim)]">
            v1.0
          </span>
        </header>

        <h1
          className="reveal mt-8 font-[family-name:var(--font-display)] text-[clamp(2.8rem,11vw,8rem)] leading-[0.86] tracking-tight"
          style={{ animationDelay: "60ms" }}
        >
          HOW COOKED
          <br />
          <span style={{ color: "var(--glow)" }}>AM&nbsp;I?</span>
        </h1>
        <p
          className="reveal mt-5 max-w-md text-sm leading-relaxed text-[var(--ink-dim)]"
          style={{ animationDelay: "120ms" }}
        >
          Days left, pages to grind, current vibes. The meter does the math and
          delivers a verdict you absolutely did not ask for.
        </p>

        <div className="mt-10 grid flex-1 grid-cols-1 items-stretch gap-6 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          {/* ---- Controls ---- */}
          <section
            className="reveal flex flex-col gap-7 rounded-2xl border border-[var(--line)] bg-white/[0.02] p-6 backdrop-blur-sm sm:p-8"
            style={{ animationDelay: "180ms" }}
          >
            <Stepper
              label="Days until exam"
              value={days}
              suffix={days === 1 ? "day" : "days"}
              onChange={(n) => setDays(clampDays(n))}
              step={1}
            />
            <Stepper
              label="Pages to study"
              value={pages}
              suffix="pages"
              onChange={(n) => setPages(clampPages(n))}
              step={10}
            />

            {/* Vibes slider */}
            <div>
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-[11px] uppercase tracking-[0.28em] text-[var(--ink-dim)]">
                  Current vibes
                </span>
                <span
                  className="font-[family-name:var(--font-display)] text-lg tracking-wide"
                  style={{ color: "var(--glow)" }}
                >
                  {vibesLabel(vibes)}
                </span>
              </div>
              <input
                type="range"
                className="vibes"
                min={0}
                max={100}
                value={vibes}
                onChange={(e) => setVibes(Number(e.target.value))}
                aria-label="Current vibes from locked in to cooked"
              />
              <div className="mt-2 flex justify-between text-[10px] uppercase tracking-[0.22em] text-[var(--ink-dim)]">
                <span>locked in</span>
                <span>cooked</span>
              </div>
            </div>

            {/* Presets */}
            <div>
              <span className="text-[11px] uppercase tracking-[0.28em] text-[var(--ink-dim)]">
                Quick scenarios
              </span>
              <div className="mt-3 flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => applyPreset(p)}
                    className="rounded-full border border-[var(--line)] px-3.5 py-1.5 text-xs text-[var(--ink-dim)] transition-colors duration-200 hover:border-[var(--glow)] hover:text-[var(--ink)]"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* ---- Readout ---- */}
          <section
            className="reveal relative flex flex-col items-center justify-center gap-6 rounded-2xl border border-[var(--line)] p-6 text-center sm:p-8"
            style={{
              animationDelay: "240ms",
              background:
                "radial-gradient(80% 80% at 50% 30%, hsl(var(--heat) 80% 12% / 0.35), transparent 70%)",
            }}
          >
            {/* Gauge */}
            <div className="relative">
              <svg
                viewBox="0 0 240 240"
                className="h-[270px] w-[270px] sm:h-[300px] sm:w-[300px]"
                style={{ filter: "drop-shadow(0 0 24px hsl(var(--heat) 90% 55% / 0.35))" }}
              >
                <g transform="rotate(135 120 120)">
                  {/* track */}
                  <circle
                    cx="120"
                    cy="120"
                    r={R}
                    fill="none"
                    stroke="rgba(255,255,255,0.07)"
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeDasharray={`${ARC} ${C}`}
                  />
                  {/* heat arc */}
                  <circle
                    cx="120"
                    cy="120"
                    r={R}
                    fill="none"
                    stroke="var(--glow)"
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeDasharray={`${progress} ${C}`}
                    style={{ transition: "stroke 0.5s ease" }}
                  />
                </g>
              </svg>

              {/* Number */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div
                  className="font-[family-name:var(--font-display)] leading-none"
                  style={{
                    fontSize: "clamp(3.4rem,16vw,5.6rem)",
                    color: "var(--glow)",
                    textShadow: "0 0 30px hsl(var(--heat) 90% 55% / 0.5)",
                    animation: doom >= 90 ? "flicker 3s infinite" : undefined,
                  }}
                >
                  {shownRounded}
                  <span className="text-[0.4em] align-top">%</span>
                </div>
                <span className="mt-1 text-[10px] uppercase tracking-[0.34em] text-[var(--ink-dim)]">
                  cooked
                </span>
              </div>
            </div>

            {/* Verdict */}
            <div className="min-h-[7rem]">
              <div className="text-4xl">{verdict.emoji}</div>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(1.3rem,4.5vw,1.9rem)] leading-tight tracking-wide">
                {verdict.title}
              </h2>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[var(--ink-dim)]">
                {verdict.blurb}
              </p>
            </div>

            <button
              onClick={share}
              className="group inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs uppercase tracking-[0.2em] transition-all duration-200"
              style={{
                borderColor: "var(--glow)",
                color: copied ? "var(--bg)" : "var(--glow)",
                background: copied ? "var(--glow)" : "transparent",
              }}
            >
              {copied ? "copied the cope ✓" : "copy the cope"}
            </button>
          </section>
        </div>

        <footer className="reveal mt-10 flex flex-col items-center justify-between gap-2 border-t border-[var(--line)] pt-5 text-[11px] uppercase tracking-[0.24em] text-[var(--ink-dim)] sm:flex-row">
          <span>not financial, academic, or emotional advice</span>
          <span>made while procrastinating</span>
        </footer>
      </div>
    </main>
  );
}

// A number field with big tap-friendly − / + steppers.
function Stepper({
  label,
  value,
  suffix,
  step,
  onChange,
}: {
  label: string;
  value: number;
  suffix: string;
  step: number;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <span className="text-[11px] uppercase tracking-[0.28em] text-[var(--ink-dim)]">
        {label}
      </span>
      <div className="mt-3 flex items-center gap-3">
        <button
          onClick={() => onChange(value - step)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] text-xl text-[var(--ink-dim)] transition-colors hover:border-[var(--glow)] hover:text-[var(--ink)]"
          aria-label={`decrease ${label}`}
        >
          −
        </button>
        <div className="flex flex-1 items-baseline justify-center gap-2 rounded-xl border border-[var(--line)] bg-black/20 px-4 py-2.5">
          <input
            type="number"
            value={value}
            onChange={(e) => onChange(Number(e.target.value || 0))}
            className="w-full bg-transparent text-center font-[family-name:var(--font-display)] text-3xl tabular-nums outline-none"
            aria-label={label}
          />
          <span className="text-xs lowercase tracking-wide text-[var(--ink-dim)]">
            {suffix}
          </span>
        </div>
        <button
          onClick={() => onChange(value + step)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] text-xl text-[var(--ink-dim)] transition-colors hover:border-[var(--glow)] hover:text-[var(--ink)]"
          aria-label={`increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}
