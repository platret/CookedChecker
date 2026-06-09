// The brutal math behind your doom. Pure, deterministic, no mercy.

export interface DoomInput {
  days: number; // days until the exam
  pages: number; // pages left to study
  vibes: number; // 0 = locked in, 100 = fully cooked motivation
}

export interface Verdict {
  title: string; // the brutal headline
  blurb: string; // the salt in the wound
  emoji: string;
}

// Returns 0..100 — your official doom percentage.
export function computeDoom({ days, pages, vibes }: DoomInput): number {
  const p = Math.max(pages, 0);
  const v = Math.min(Math.max(vibes, 0), 100);

  // Nothing to study? You're basically free. Only your own vibes can sink you.
  if (p === 0) return Math.round((v / 100) * 6);

  // Exam "today" (0 days) still leaves you a panicked sliver of a day.
  const effectiveDays = Math.max(days, 0.4);

  // Pages you must grind per day to survive.
  const load = p / effectiveDays;

  // 18 pages/day is a hard-but-survivable grind => stress of 1.0.
  const stress = load / 18;

  // Saturating curve: doom ramps fast then plateaus near certain death.
  const base = 1 - Math.exp(-stress);

  // Vibes scale the whole thing: monk mode 0.55x, doomscroller 1.55x.
  const vibesMult = 0.55 + (v / 100) * 1.0;

  const doom = Math.min(1, Math.max(0, base * vibesMult));
  return Math.round(doom * 100);
}

// Pulls the verdict for a given doom score.
export function getVerdict(doom: number): Verdict {
  if (doom <= 12)
    return {
      emoji: "🧊",
      title: "Stone cold. You're the curve.",
      blurb: "Other people are afraid of you. Go outside, you've earned it.",
    };
  if (doom <= 30)
    return {
      emoji: "🥗",
      title: "Lightly tossed. You're fine.",
      blurb: "A real one. Close this tab and do literally anything else.",
    };
  if (doom <= 48)
    return {
      emoji: "🍳",
      title: "Simmering. Eyes on the pan.",
      blurb: "Doable, but the phone goes in another room. Right now.",
    };
  if (doom <= 65)
    return {
      emoji: "🔥",
      title: "Well done. Praying to the curve.",
      blurb: "It's grind-or-grovel hours. Pick one, and pick it fast.",
    };
  if (doom <= 82)
    return {
      emoji: "🍗",
      title: "Deep fried. Cancel your weekend.",
      blurb: "Sleep is a luxury you can no longer afford. Energy drink time.",
    };
  if (doom <= 94)
    return {
      emoji: "💀",
      title: "Cremated. Light a candle.",
      blurb: "Statistically you're studying the wrong chapter anyway. Godspeed.",
    };
  return {
    emoji: "☠️",
    title: "Beyond cooked. Geologically cooked.",
    blurb: "Start drafting the 'dear professor, my grandma...' email now.",
  };
}

// Heat-driven hue: icy cyan at 0 doom, molten red at 100.
export function doomHue(doom: number): number {
  // 188 (cyan) -> 6 (red)
  return 188 - (doom / 100) * 182;
}
