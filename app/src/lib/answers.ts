/* The questionnaire answers.
   Every field says (a) WHY we ask it and (b) HOW it affects matching.
   Fields marked "FLAG: no matching effect" are kept on purpose but currently do not change
   who you see. They are candidates to cut or to wire up later. */
import type { Age, Concern, Format, Game, Lang, Level, TimeBucket } from "./data";

export type Answers = {
  /* ---------- Part 1: Personal ---------- */

  /** Location (US state code, or "INTL").
   *  WHY: licensed clinicians can only see clients in states where they hold a licence, and
   *  location tells us your time zone. Also leaves room for in-person sessions later.
   *  MATCHING: FILTER — licensed providers not licensed in your state (directly or through
   *  PSYPACT) are hidden. Also sets the time zone used for the availability score and the
   *  booking calendar. */
  state: string;

  /** Age range.
   *  WHY: players under 18 need a parent or guardian to consent to care.
   *  MATCHING: FLAG: no matching effect. Only adds a guardian-consent note at booking. */
  age: Age | "";

  /** Session language.
   *  WHY: therapy only works if you can say exactly what you mean.
   *  MATCHING: FILTER — providers who don't offer sessions in this language are hidden. */
  lang: Lang;

  /** Session types you're open to. Video is on by default because players are usually travelling.
   *  WHY: some players can't talk out loud in a team house or hotel room, so text chat matters.
   *  MATCHING: FILTER — providers who offer none of your picked formats are hidden. */
  formats: Format[];

  /** When you can meet (in your local time).
   *  WHY: scrim blocks and tournament days eat most of the day; late-night slots are a real need.
   *  MATCHING: SCORE (Availability, 15%) — share of your picked times where the provider has
   *  openings, after converting their hours into your time zone. */
  times: TimeBucket[];

  /** Max you'd pay per session out of pocket.
   *  WHY: cost is the #1 reason people stop going to therapy.
   *  MATCHING: SCORE (Cost, 15%) — full points at or under budget, falling off the further over
   *  budget a provider is; a sliding scale wins some back. Ignored if your org covers you. */
  budget: number;

  /** Provider gender preference.
   *  WHY: some players, especially women in voice-chat-heavy games, are more open with a provider of a certain gender.
   *  MATCHING: SCORE (Preferences, 10%). */
  gender: "any" | "woman" | "man" | "nonbinary";

  /** Session style preference.
   *  WHY: some players want homework and drills, others want space to talk.
   *  MATCHING: SCORE (Preferences, 10%), partial credit for the other style. */
  style: "any" | "structured" | "talk";

  /* ---------- Part 2: Career ---------- */

  /** Games you play. "Other" opens a text box (otherGame).
   *  WHY: a provider who knows your game understands what "we threw a 12-3 lead" means
   *  without a ten-minute explanation.
   *  MATCHING: SCORE (Esports experience, 20%). otherGame is compared as text against each
   *  provider's game list. */
  games: Game[];
  otherGame: string;

  /** Competitive level.
   *  WHY: a pro under contract and a high-schooler on a club team face different pressures.
   *  MATCHING: SCORE (Esports experience, 20%) — provider has worked with players at this level. */
  level: Level | "";

  /** Team or organization name (optional).
   *  WHY: lets us check whether your org or school has a GetGud partnership.
   *  MATCHING: FLAG: no matching effect. Only the partner code below changes cost. */
  team: string;

  /** Partner code from your org or collegiate program (optional).
   *  WHY: this is how the business model works: orgs pay a subscription, players book free.
   *  MATCHING: SCORE (Cost) — a valid code gives every provider full cost points and shows
   *  "Covered by your org" instead of a price. */
  code: string;

  /** In-game role (optional, free text).
   *  WHY: IGLs and shotcallers carry extra pressure.
   *  MATCHING: FLAG: no matching effect. Shown to your provider as context. */
  role: string;

  /** Hours of play per week.
   *  WHY: very high hours are an early burnout and sleep signal.
   *  MATCHING: FLAG: no matching effect. Shown to your provider as context. */
  hoursPerWeek: number;

  /** What you want help with (multi-select) and the top one.
   *  WHY: this is the core of the match: a provider's specialties should cover what's actually going on.
   *  MATCHING: SCORE (Care needed, 40%) — share of your concerns on the provider's specialty
   *  list, with your top concern counting double. Picking "Feeling down or hopeless" also
   *  routes you to licensed clinicians only (see care). */
  concerns: Concern[];
  top: Concern | "";

  /** How long it's been going on.
   *  WHY: helps the provider plan the first session.
   *  MATCHING: FLAG: no matching effect. */
  duration: "weeks" | "months" | "year" | "";

  /** How much it's affecting your game (1–5).
   *  WHY: gives the provider a baseline to measure progress against.
   *  MATCHING: FLAG: no matching effect. */
  impactPlay: number;

  /** How much it's affecting life outside the game (1–5).
   *  WHY: high impact outside the game is a clinical signal, not a performance one.
   *  MATCHING: FILTER — 4 or 5 routes you to licensed clinicians only. */
  impactLife: number;

  /** Type of care you want.
   *  WHY: therapy (licensed clinician) and mental performance coaching are different services.
   *  MATCHING: FILTER — "therapy" hides coach-only providers; "coaching" ranks CMPCs first
   *  (Preferences score); "not sure" shows both. */
  care: "therapy" | "coaching" | "unsure";

  /** Are you in crisis or thinking about hurting yourself?
   *  WHY: safety first. A booking two days out is not the right help for a crisis.
   *  MATCHING: FILTER — "yes" shows crisis lines immediately and limits matches to licensed clinicians. */
  crisis: "yes" | "no";

  /** Want to talk about medication?
   *  WHY: only psychiatrists (MDs) can prescribe.
   *  MATCHING: SCORE (Preferences, 10%) — prescribers get full points. */
  meds: boolean;
};

export const DEFAULT_ANSWERS = (): Answers => ({
  state: "",
  age: "",
  lang: "en",
  formats: ["video"],
  times: [],
  budget: 120,
  gender: "any",
  style: "any",
  games: [],
  otherGame: "",
  level: "",
  team: "",
  code: "",
  role: "",
  hoursPerWeek: 25,
  concerns: [],
  top: "",
  duration: "",
  impactPlay: 3,
  impactLife: 2,
  care: "unsure",
  crisis: "no",
  meds: false,
});

export const part1Done = (a: Answers) => !!(a.state && a.age && a.formats.length && a.times.length);
export const part2Done = (a: Answers) =>
  !!(a.games.length && (!a.games.includes("other") || a.otherGame.trim()) && a.level && a.concerns.length);
