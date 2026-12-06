/* GetGud matching: simple filters + a weighted score. Not machine learning.

   PLAIN ENGLISH
   1. Filter. A provider is hidden if:
      - you need clinical care (you asked for therapy, picked "feeling down or hopeless",
        rated life impact 4–5, or said you're in crisis) and they are a coach, not a clinician;
      - they are a licensed clinician but not licensed in your state (directly or via PSYPACT);
      - they don't speak your language;
      - they offer none of the session types you picked.
   2. Score out of 100:
      - Care needed           40%  share of your concerns they specialise in (top concern x2)
      - Esports experience    20%  knows your game(s) (60%) + has worked at your level (40%)
      - Availability          15%  share of your picked times they're open, in YOUR time zone
      - Cost                  15%  full at/under budget or org-covered, falls off when over
      - Preferences           10%  gender, style, medication, coaching vs therapy
   3. Sort by score, cheaper first on ties.
   The "why this match" line is the strongest two reasons that actually scored. */
import { type Answers } from "./answers";
import {
  GAMES, HOURS, LANGS, LEVELS, PARTNER_CODE, PROVIDERS, PSYPACT, SHORT, STATE_NAME, TIMES, TZ,
  bucketOf, userOffset, type Provider, type TimeBucket,
} from "./data";

export const WEIGHTS = { care: 40, scene: 20, schedule: 15, cost: 15, prefs: 10 } as const;
export const WEIGHT_LABEL: Record<keyof typeof WEIGHTS, string> = {
  care: "Care needed",
  scene: "Esports experience",
  schedule: "Availability",
  cost: "Cost",
  prefs: "Preferences",
};

export const covered = (a: Answers) => a.code.trim().toUpperCase() === PARTNER_CODE;

export type CareMode = { mode: "clinical" | "perf" | "either"; why: string };
export function careMode(a: Answers): CareMode {
  if (a.crisis === "yes") return { mode: "clinical", why: "You said you might be in crisis, so only licensed clinicians are shown." };
  if (a.concerns.includes("mood")) return { mode: "clinical", why: "Feeling down or hopeless is a clinical concern, so only licensed clinicians are shown." };
  if (a.impactLife >= 4) return { mode: "clinical", why: "This is hitting your life outside the game hard, so only licensed clinicians are shown." };
  if (a.care === "therapy") return { mode: "clinical", why: "You asked for therapy, so only licensed clinicians are shown." };
  if (a.care === "coaching") return { mode: "perf", why: "You asked for performance coaching, so certified coaches rank first." };
  return { mode: "either", why: "Licensed clinicians and certified performance coaches are both shown." };
}

/** Provider's working hours converted into the user's local hours (0–23 only). */
export function hoursInUserTz(p: Provider, a: Answers): number[] {
  const delta = userOffset(a.state) - TZ[p.tz].off;
  return p.hours.map((h) => h + delta).filter((h) => h >= 7 && h <= 23);
}
export function openBuckets(p: Provider, a: Answers): TimeBucket[] {
  const hs = hoursInUserTz(p, a);
  const out = new Set<TimeBucket>();
  hs.forEach((h) => { const b = bucketOf(h); if (b) out.add(b); });
  if (p.weekends) out.add("weekend");
  return [...out];
}

/** Returns a reason string if the provider is filtered out, or "" if eligible. */
export function exclusion(p: Provider, a: Answers, mode: CareMode["mode"]): string {
  const licensed = p.kind !== "perf";
  if (mode === "clinical" && !licensed) return "Performance coach — can't treat clinical concerns.";
  if (licensed) {
    if (a.state === "INTL") return "Licensed in the US only.";
    const ok = p.states.includes(a.state) || (p.psypact && PSYPACT.has(a.state));
    if (!ok) return `Not licensed in ${STATE_NAME[a.state] ?? "your state"}.`;
  }
  if (!p.langs.includes(a.lang)) return `Doesn't offer sessions in ${LANGS[a.lang]}.`;
  if (!p.formats.some((f) => a.formats.includes(f))) return "Doesn't offer the session types you picked.";
  return "";
}

const gameName = (g: string) => GAMES[g as keyof typeof GAMES] ?? g;

export type MatchResult = {
  p: Provider;
  total: number;
  parts: Record<keyof typeof WEIGHTS, number>;
  reasons: { w: number; text: string }[];
  minus: string[];
  whyLine: string;
};

export function score(p: Provider, a: Answers, mode: CareMode["mode"]): MatchResult {
  const reasons: { w: number; text: string }[] = [];
  const minus: string[] = [];

  // Care needed
  let tot = 0, hit = 0;
  const hits: string[] = [];
  a.concerns.forEach((c) => {
    const w = c === a.top ? 2 : 1;
    tot += w;
    if (p.spec.includes(c)) { hit += w; hits.push(c); }
  });
  const care = tot ? hit / tot : 0;
  if (hits.length) {
    const topFirst = [...hits].sort((x) => (x === a.top ? -1 : 1)).slice(0, 2);
    reasons.push({ w: WEIGHTS.care * care + (a.top && hits.includes(a.top) ? 5 : 0), text: "Works with " + topFirst.map((c) => SHORT[c as keyof typeof SHORT]).join(" and ") });
  }
  if (a.top && !p.spec.includes(a.top)) minus.push(`${cap(SHORT[a.top])} isn't a listed specialty`);

  // Esports experience
  const gm = a.games.filter((g) => g !== "other" && p.games.includes(g));
  const og = a.otherGame.trim().toLowerCase();
  const otherHit = !!og && p.games.some((g) => GAMES[g].toLowerCase().includes(og) || og.includes(GAMES[g].toLowerCase()));
  const lv = !!a.level && p.levels.includes(a.level);
  const gamePart = gm.length || otherHit ? 0.6 : p.games.length ? 0.1 : 0.25; // no game list = works across titles
  const scene = gamePart + (lv ? 0.4 : 0);
  if (gm.length || otherHit) reasons.push({ w: WEIGHTS.scene * scene + 2, text: "Knows " + [...gm.map(gameName), ...(otherHit ? [a.otherGame.trim()] : [])].slice(0, 2).join(" and ") });
  else if (lv) reasons.push({ w: WEIGHTS.scene * scene, text: `Works with ${LEVELS[a.level as keyof typeof LEVELS].toLowerCase()} players` });

  // Availability (time-zone aware)
  const open = openBuckets(p, a);
  const ov = a.times.filter((t) => open.includes(t));
  const schedule = a.times.length ? ov.length / a.times.length : 1;
  if (ov.length) reasons.push({ w: WEIGHTS.schedule * schedule, text: "Open " + ov.slice(0, 2).map((t) => shortTime(t)).join(" and ") });
  if (a.times.length && !ov.length) minus.push("No openings in the times you picked");

  // Cost
  let cost = 1;
  if (covered(a)) reasons.push({ w: 9, text: "Covered by your org" });
  else if (p.price <= a.budget) reasons.push({ w: 6, text: `Within your $${a.budget} budget` });
  else {
    cost = Math.max(0, 1 - ((p.price - a.budget) / a.budget) * 2);
    if (p.sliding) cost = Math.min(1, cost + 0.25);
    minus.push(`$${p.price - a.budget} over budget${p.sliding ? " (sliding scale available)" : ""}`);
  }

  // Preferences
  const pr: number[] = [];
  if (a.gender !== "any") pr.push(p.gender === a.gender ? 1 : 0);
  if (a.style !== "any") pr.push(p.style === a.style ? 1 : 0.3);
  if (a.meds) { pr.push(p.meds ? 1 : 0); if (p.meds) reasons.push({ w: 8, text: "Can prescribe medication" }); }
  if (mode === "perf") pr.push(p.kind !== "clinical" ? 1 : 0.4);
  const prefs = pr.length ? pr.reduce((x, y) => x + y, 0) / pr.length : 1;

  const parts = { care, scene, schedule, cost, prefs };
  const total = Math.round(
    (Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).reduce((t, k) => t + parts[k] * WEIGHTS[k], 0),
  );
  const top2 = [...reasons].sort((x, y) => y.w - x.w).slice(0, 2).map((r) => r.text);
  const whyLine = top2.length ? top2.join(" · ") : "Closest available fit for your answers";
  return { p, total, parts, reasons, minus, whyLine };
}

export function runMatch(a: Answers) {
  const cm = careMode(a);
  const ranked: MatchResult[] = [];
  const excluded: { p: Provider; reason: string }[] = [];
  PROVIDERS.forEach((p) => {
    const r = exclusion(p, a, cm.mode);
    if (r) excluded.push({ p, reason: r });
    else ranked.push(score(p, a, cm.mode));
  });
  ranked.sort((x, y) => y.total - x.total || x.p.price - y.p.price);
  return { cm, ranked, excluded };
}

function shortTime(t: TimeBucket) {
  return t === "late" ? "late night" : TIMES[t].toLowerCase();
}
function cap(s: string) { return s[0].toUpperCase() + s.slice(1); }

/* ---------------- booking calendar (simulated) ---------------- */
export type Slot = { h: number; taken: boolean; pref: boolean };

export function nextDays(n = 14): Date[] {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return Array.from({ length: n }, (_, i) => { const d = new Date(t); d.setDate(t.getDate() + i + 1); return d; });
}
export const dkey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fromKey = (k: string) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };

/** Open times for a provider on a day, already in the user's time zone. Some are "taken" by a
 *  fixed pseudo-random pattern so the calendar looks real; bookedKeys holds your own bookings. */
export function slotsFor(p: Provider, d: Date, a: Answers, bookedKeys: Set<string> = new Set()): Slot[] {
  const wk = d.getDay() === 0 || d.getDay() === 6;
  if (wk && !p.weekends) return [];
  let hrs = hoursInUserTz(p, a);
  if (wk) hrs = hrs.filter((h) => h >= 10 && h <= 18).length ? hrs.filter((h) => h >= 10 && h <= 18) : hrs.slice(0, 3);
  return hrs.map((h) => {
    const taken = (p.id * 31 + d.getDate() * 7 + d.getMonth() * 3 + h * 13) % 5 < 2 || bookedKeys.has(`${p.id}|${dkey(d)}|${h}`);
    const b = bucketOf(h);
    return { h, taken, pref: (b != null && a.times.includes(b)) || (wk && a.times.includes("weekend")) };
  });
}
export function nextOpen(p: Provider, a: Answers): { d: Date; h: number } | null {
  for (const d of nextDays()) {
    const s = slotsFor(p, d, a).find((x) => !x.taken);
    if (s) return { d, h: s.h };
  }
  return null;
}
export const fmtH = (h: number) => `${h % 12 || 12}:00 ${h >= 12 ? "PM" : "AM"}`;
export const fmtD = (d: Date, short = false) =>
  d.toLocaleDateString("en-US", short ? { weekday: "short", month: "short", day: "numeric" } : { weekday: "long", month: "long", day: "numeric" });
export const priceLine = (p: Provider, a: Answers) =>
  covered(a) ? "Covered by your org" : `$${p.price} / 50 min${p.sliding ? " · sliding scale" : ""}`;
export { HOURS };
