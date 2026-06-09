# How Cooked Am I? 🔥

A thermal doom meter for your next exam. Feed it three numbers, get back a brutal
**doom percentage** and a verdict you absolutely did not ask for.

> Days left · Pages to study · Current vibes → **how cooked you are**

The whole interface runs hot: as your doom climbs, the page heats up from icy cyan
to molten red, ember particles start rising, and the big number flickers like a dying
filament once you cross into "cremated" territory.

## The math

Doom is a pure, deterministic function of three inputs ([`src/lib/doom.ts`](src/lib/doom.ts)):

- **`load = pages / max(days, 0.4)`** — the pages-per-day grind you've signed up for
- **`stress = load / 18`** — 18 pages/day is the "hard but survivable" baseline
- **`base = 1 − e^(−stress)`** — a saturating curve, so doom ramps fast then plateaus near certain death
- **`vibes`** scale the whole thing from `0.55×` (monk mode) to `1.55×` (terminally online)

Zero pages to study? You're basically free — only your own vibes can sink you.

## Stack

- **Next.js 16** (App Router) + **React 19**
- **TypeScript** + **Tailwind CSS v4**
- **Anton** (display) × **JetBrains Mono** (everything else)
- Canvas ember particles, SVG heat gauge, CSS grain + scanlines
- Zero dependencies beyond the framework. No backend, no tracking.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Deploy

Deployed on [Vercel](https://vercel.com). Push to `main` and it ships.

---

_Not financial, academic, or emotional advice. Made while procrastinating._
