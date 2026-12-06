/* Steps 4 + 5 — the questionnaire.
   Why each question is asked and how it affects matching is documented field-by-field in
   src/lib/answers.ts. Short versions are repeated inline below as `// WHY / MATCH` comments. */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChipGroup, Field, PrivacyNote, Scale, Section, WhyWeAsk } from "@/components/gg/form";
import { Stepper } from "@/components/gg/stepper";
import { Footer, Navbar, Page } from "@/components/gg/shell";
import { primaryBtn } from "./Signup";
import { useStore } from "@/lib/store";
import { part1Done, part2Done, type Answers } from "@/lib/answers";
import { AGES, CONCERNS, FORMATS, GAMES, LANGS, LEVELS, PARTNER_CODE, STATES, TIMES, tzLabel } from "@/lib/data";
import { covered } from "@/lib/match";

const inputCls = "h-12 rounded-none border-border bg-card text-base";

/** Fills realistic answers for the demo recording (Kai, collegiate Valorant IGL in Texas). */
const DEMO: Partial<Answers> = {
  state: "TX", age: "18-24", lang: "en", formats: ["video", "chat"], times: ["evening", "late"], budget: 120,
  gender: "any", style: "structured", games: ["valorant", "cs2"], otherGame: "", level: "varsity", team: "UT Dallas Esports",
  code: PARTNER_CODE, role: "IGL", hoursPerWeek: 30, concerns: ["tilt", "perf", "team"], top: "tilt", duration: "months",
  impactPlay: 4, impactLife: 2, care: "unsure", crisis: "no", meds: false,
};

function DemoFill({ onFill }: { onFill: () => void }) {
  return (
    <button type="button" onClick={onFill} className="hud inline-flex items-center gap-1.5 hover:text-foreground">
      <Wand2 className="size-3.5" /> Fill demo answers
    </button>
  );
}

export function Personal() {
  const { answers: a, setAnswers } = useStore();
  const nav = useNavigate();
  const [tried, setTried] = useState(false);
  const ok = part1Done(a);

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page>
        <Stepper current={2} />
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl uppercase">About you</h1>
            <p className="mt-1 text-muted-foreground">Logistics first, so every match can actually see you.</p>
          </div>
          <DemoFill onFill={() => setAnswers(DEMO)} />
        </div>

        <div className="mt-6 space-y-8">
          <Section title="Where & who" kicker="Part 1 of 2">
            {/* WHY: clinicians can only see clients in states where they're licensed; location also gives your time zone,
                and leaves room for in-person sessions later.
                MATCH: FILTER on licence (direct or PSYPACT) + sets the time zone for availability and the calendar. */}
            <Field why="state" label="Where are you based right now?" hint="Where you'll be for most sessions. We use it for licensing and your time zone.">
              <Select value={a.state} onValueChange={(v) => setAnswers({ state: v })}>
                <SelectTrigger className="!h-12 w-full rounded-none border-border bg-card text-base">
                  <SelectValue placeholder="Choose a state" />
                </SelectTrigger>
                <SelectContent className="max-h-72 rounded-none">
                  {STATES.map(([c, n]) => <SelectItem key={c} value={c}>{n}</SelectItem>)}
                  <SelectItem value="INTL">Outside the US</SelectItem>
                </SelectContent>
              </Select>
              {a.state && <p className="text-sm text-muted-foreground">Times will show in <b className="text-foreground">{tzLabel(a.state)}</b>.</p>}
            </Field>

            {/* WHY: under-18 players need a guardian to consent to care.
                MATCH: FLAG — no matching effect. Only adds a consent note at booking. */}
            <Field why="age" label="Age">
              <ChipGroup options={AGES} value={a.age} onChange={(v) => setAnswers({ age: v })} />
            </Field>

            {/* WHY: therapy only works if you can say exactly what you mean.  MATCH: FILTER on provider languages. */}
            <Field why="lang" label="Session language">
              <ChipGroup options={LANGS} value={a.lang} onChange={(v) => setAnswers({ lang: v })} />
            </Field>
          </Section>

          <Section title="When & how">
            {/* WHY: some players can't talk out loud in a team house or hotel room.  Video is pre-selected (virtual by default).
                MATCH: FILTER — providers offering none of these are hidden. */}
            <Field why="formats" label="Session types you're OK with" hint="Pick all that work. Every session is virtual.">
              <ChipGroup multi options={FORMATS} value={a.formats} onChange={(v) => setAnswers({ formats: v })} />
            </Field>

            {/* WHY: scrim blocks and match days eat most of the day.
                MATCH: SCORE (Availability 15%) — overlap with provider hours, converted into your time zone. */}
            <Field why="times" label="When are you usually free?" hint="Your local time. Pick all that work.">
              <ChipGroup multi options={TIMES} value={a.times} onChange={(v) => setAnswers({ times: v })} />
            </Field>
          </Section>

          <Section title="Cost & fit">
            {/* WHY: cost is the #1 reason people stop going.
                MATCH: SCORE (Cost 15%) — full points at/under budget, falls off when over; ignored if your org covers you. */}
            <Field why="budget" label="Most you'd pay per session" hint="If your org or school has a GetGud partnership, you'll add the code in the next part and pay $0.">
              <div className="flex items-center gap-4">
                <input
                  type="range" min={40} max={300} step={10} value={a.budget}
                  onChange={(e) => setAnswers({ budget: +e.target.value })}
                  className="h-11 flex-1 accent-[var(--primary)]"
                  aria-label="Budget per session"
                />
                <span className="w-20 text-right font-display text-2xl font-bold tabnum">${a.budget}</span>
              </div>
            </Field>

            {/* WHY: some players open up more with a provider of a certain gender.  MATCH: SCORE (Preferences 10%). */}
            <Field label="Provider gender" optional>
              <ChipGroup options={{ any: "No preference", woman: "Woman", man: "Man", nonbinary: "Nonbinary" }} value={a.gender} onChange={(v) => setAnswers({ gender: v })} />
            </Field>

            {/* WHY: some want drills and homework, some want space to talk.  MATCH: SCORE (Preferences 10%). */}
            <Field why="prefs" label="Session style" optional>
              <ChipGroup options={{ any: "No preference", structured: "Structured, with drills", talk: "Talk it through" }} value={a.style} onChange={(v) => setAnswers({ style: v })} />
            </Field>
          </Section>
        </div>

        {tried && !ok && (
          <p role="alert" className="mt-6 border-l-2 border-amber bg-amber-soft px-3 py-2 text-sm text-amber">
            Add your location, age, at least one session type, and when you're free.
          </p>
        )}
        <div className="mt-8 space-y-3">
          <Button size="lg" className={primaryBtn} onClick={() => (ok ? nav("/q/career") : setTried(true))}>
            Next: your game <ArrowRight className="size-5" />
          </Button>
          <PrivacyNote />
        </div>
      </Page>
      <Footer />
    </div>
  );
}

export function Career() {
  const { answers: a, setAnswers } = useStore();
  const nav = useNavigate();
  const [tried, setTried] = useState(false);
  const ok = part2Done(a);
  const games = Object.entries(GAMES) as [keyof typeof GAMES, string][];

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page>
        <Stepper current={3} />
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl uppercase">Your game</h1>
            <p className="mt-1 text-muted-foreground">So your provider already gets the scene.</p>
          </div>
          <DemoFill onFill={() => setAnswers(DEMO)} />
        </div>

        <div className="mt-6 space-y-8">
          <Section title="Career" kicker="Part 2 of 2">
            {/* WHY: a provider who knows your title gets "we threw a 12-3 lead" without explanation.
                MATCH: SCORE (Esports experience 20%). "Other" opens a text box; that text is matched against provider game lists. */}
            <Field why="games" label="What do you play competitively?" hint="Pick all that apply.">
              <ChipGroup multi options={games} value={a.games} onChange={(v: Answers["games"]) => setAnswers({ games: v, otherGame: v.includes("other") ? a.otherGame : "" })} />
              {a.games.includes("other") && (
                <Input
                  autoFocus
                  aria-label="Other game"
                  placeholder="Type your game, e.g. Marvel Rivals"
                  className={inputCls + " mt-2 border-primary"}
                  value={a.otherGame}
                  maxLength={40}
                  onChange={(e) => setAnswers({ otherGame: e.target.value })}
                />
              )}
            </Field>

            {/* WHY: a contracted pro and a high-school club player face different pressure.
                MATCH: SCORE (Esports experience 20%) — provider has worked with your level. */}
            <Field why="level" label="Experience level">
              <Select value={a.level} onValueChange={(v) => setAnswers({ level: v as Answers["level"] })}>
                <SelectTrigger className="!h-12 w-full rounded-none border-border bg-card text-base"><SelectValue placeholder="Choose one" /></SelectTrigger>
                <SelectContent className="rounded-none">
                  {Object.entries(LEVELS).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              {/* WHY: lets us check for an org partnership.  MATCH: FLAG — no matching effect (only the code changes cost). */}
              <Field label="Team / org" optional>
                <Input className={inputCls} value={a.team} onChange={(e) => setAnswers({ team: e.target.value })} placeholder="e.g. UTD Esports" />
              </Field>
              {/* WHY: IGLs carry extra pressure.  MATCH: FLAG — no matching effect; shown to your provider as context. */}
              <Field label="Role" optional>
                <Input className={inputCls} value={a.role} onChange={(e) => setAnswers({ role: e.target.value })} placeholder="e.g. IGL, support" />
              </Field>
            </div>

            {/* WHY: the business model — orgs/schools subscribe, players book at $0.
                MATCH: SCORE (Cost) — valid code = full cost points for every provider + "Covered by your org". */}
            <Field why="code" label="Partner code" optional hint={`From your org or school. For the demo, use ${PARTNER_CODE}.`}>
              <Input className={inputCls + " uppercase"} value={a.code} onChange={(e) => setAnswers({ code: e.target.value })} placeholder="XXXX-XXXX" />
              {covered(a) && <p className="text-sm font-bold text-primary">Code accepted — sessions are covered by your program.</p>}
            </Field>

            {/* WHY: very high hours are an early burnout/sleep signal.  MATCH: FLAG — no matching effect; context for provider. */}
            <Field why="role" label={`Hours of play per week: ${a.hoursPerWeek}${a.hoursPerWeek >= 90 ? "+" : ""}`}>
              <input type="range" min={0} max={90} step={5} value={a.hoursPerWeek} onChange={(e) => setAnswers({ hoursPerWeek: +e.target.value })} className="h-11 w-full accent-[var(--primary)]" aria-label="Hours per week" />
            </Field>
          </Section>

          <Section title="Type of care">
            {/* WHY: the core of the match.
                MATCH: SCORE (Care needed 40%) — share of your concerns on their specialty list, top concern x2.
                "Feeling down or hopeless" also FILTERS to licensed clinicians only. */}
            <Field why="concerns" label="What's weighing on you?" hint="Pick all that apply.">
              <ChipGroup
                multi
                cols={1}
                options={CONCERNS}
                value={a.concerns}
                onChange={(v: Answers["concerns"]) => setAnswers({ concerns: v, top: v.includes(a.top as never) ? a.top : v[0] ?? "" })}
              />
            </Field>
            {a.concerns.length > 1 && (
              <Field label="Which one matters most right now?" hint="Counts double in matching.">
                <ChipGroup options={a.concerns.map((c) => [c, CONCERNS[c]] as [string, string])} value={a.top} onChange={(v) => setAnswers({ top: v })} />
              </Field>
            )}

            {/* WHY: helps the provider plan session one.  MATCH: FLAG — no matching effect. */}
            <Field label="How long has it been going on?" optional>
              <ChipGroup options={{ weeks: "A few weeks", months: "A few months", year: "A year or more" }} value={a.duration} onChange={(v) => setAnswers({ duration: v })} />
            </Field>

            {/* WHY: a baseline to measure progress.  MATCH: FLAG — no matching effect. */}
            <Field label="How much is it affecting your game?">
              <Scale value={a.impactPlay} onChange={(n) => setAnswers({ impactPlay: n })} low="Barely" high="A lot" />
            </Field>

            {/* WHY: high impact outside the game is a clinical signal.  MATCH: FILTER — 4–5 = licensed clinicians only. */}
            <Field why="impact" label="How much is it affecting life outside the game?">
              <Scale value={a.impactLife} onChange={(n) => setAnswers({ impactLife: n })} low="Barely" high="A lot" />
            </Field>

            {/* WHY: therapy and performance coaching are different services.
                MATCH: FILTER — "Therapy" hides coaches; "Coaching" ranks CMPCs first; "Not sure" shows both. */}
            <Field why="care" label="What kind of help do you want?">
              <ChipGroup
                cols={1}
                options={{
                  therapy: "Therapy — a licensed clinician",
                  coaching: "Mental performance coaching — routines, focus, pressure",
                  unsure: "Not sure — show me both",
                }}
                value={a.care}
                onChange={(v) => setAnswers({ care: v })}
              />
            </Field>

            {/* WHY: only psychiatrists can prescribe.  MATCH: SCORE (Preferences 10%). */}
            <label className="flex min-h-11 items-center justify-between gap-4 border border-border bg-card px-3.5 py-2">
              <span className="text-sm">I'd like to talk about medication</span>
              <Switch checked={a.meds} onCheckedChange={(v) => setAnswers({ meds: v })} />
            </label>
            <div className="-mt-3"><WhyWeAsk k="meds" /></div>

            {/* WHY: safety first. A booking days away is not crisis care.
                MATCH: FILTER — "yes" shows crisis lines now and limits matches to licensed clinicians. */}
            <Field why="crisis" label="Are you thinking about hurting yourself, or in crisis right now?">
              <ChipGroup options={{ no: "No", yes: "Yes" }} value={a.crisis} onChange={(v) => setAnswers({ crisis: v })} />
              {a.crisis === "yes" && (
                <div role="alert" className="mt-2 border border-amber bg-amber-soft p-4 text-sm">
                  <p className="flex items-center gap-2 font-bold text-amber"><AlertTriangle className="size-4" /> Please reach out now — you don't have to wait for a booking.</p>
                  <p className="mt-1 text-foreground">
                    In the US, call or text <a className="font-bold underline" href="tel:988">988</a> (Suicide & Crisis Lifeline), any time. Outside the US, contact local emergency services. We'll still show you licensed clinicians for ongoing support.
                  </p>
                </div>
              )}
            </Field>
          </Section>
        </div>

        {tried && !ok && (
          <p role="alert" className="mt-6 border-l-2 border-amber bg-amber-soft px-3 py-2 text-sm text-amber">
            Add at least one game{a.games.includes("other") && !a.otherGame.trim() ? " (and type your other game)" : ""}, your level, and what's weighing on you.
          </p>
        )}
        <div className="mt-8 grid grid-cols-[auto_1fr] gap-3">
          <Button variant="outline" size="lg" className="h-13 rounded-none border-line-strong bg-transparent" onClick={() => nav("/q/personal")} aria-label="Back">
            <ArrowLeft className="size-5" />
          </Button>
          <Button size="lg" className={primaryBtn} onClick={() => (ok ? nav("/matches") : setTried(true))}>
            Find my matches <ArrowRight className="size-5" />
          </Button>
        </div>
        <div className="mt-3"><PrivacyNote /></div>
      </Page>
      <Footer />
    </div>
  );
}
