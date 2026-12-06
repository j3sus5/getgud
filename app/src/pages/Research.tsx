/* Research — the team's case for GetGud, ported from the first prototype (site/views.js "research").
   Wording kept; edited only where the new app works differently (no weight sliders, no teams page,
   no free intro calls, 988 only). The question rationale comes from lib/research.ts, the same text
   the questionnaire's "Why we ask" notes show. */
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer, Navbar, Page } from "@/components/gg/shell";
import { EFFECT_STYLE } from "@/components/gg/form";
import { primaryBtn } from "./Signup";
import { SOURCES as S, WHY, type Source } from "@/lib/research";
import { WEIGHTS, WEIGHT_LABEL } from "@/lib/match";
import { useNextStep, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

function Src({ list, className }: { list: Source[]; className?: string }) {
  return (
    <p className={cn("text-xs text-muted-foreground", className)}>
      {list.map((s, i) => (
        <span key={s.href}>
          {i > 0 && " · "}
          <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 underline underline-offset-2 hover:text-primary">
            {s.label}<ExternalLink className="size-3" />
          </a>
        </span>
      ))}
    </p>
  );
}

function H2({ kicker, children }: { kicker: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <p className="hud mb-1 text-primary">{kicker}</p>
      <h2 className="text-2xl uppercase">{children}</h2>
    </div>
  );
}

const STATS: { n: string; t: string; s: Source }[] = [
  { n: "78.7%", t: "of 72 professional FPS players showed signs of anxiety or depression on a standard screening questionnaire.", s: S.birch },
  { n: "23.6%", t: "of the same players reported moderately severe to severe depression symptoms.", s: S.birch },
  { n: "3–10 hrs", t: "of daily practice among collegiate players. 56% reported eye fatigue and 36% wrist pain.", s: S.difrancisco },
  { n: "260+", t: "schools in the National Association of Collegiate Esports.", s: S.nace },
];

const OPTIONS: { name: string; does: string; missing: string; us?: boolean }[] = [
  { name: "BetterHelp, Talkspace", does: "Licensed therapy by subscription, roughly $70 to $100 a week.", missing: "No way to find a therapist who understands competitive gaming." },
  { name: "Healthy Gamer", does: "Coaching for gamers, $35 to $75 a session.", missing: "Coaching only. It says itself that coaching is not a substitute for therapy." },
  { name: "Take This, CheckPoint", does: "Education, advocacy, and community resources.", missing: "They do not provide treatment." },
  { name: "Rise Above The Disorder", does: "Nonprofit that funds therapy for gamers.", missing: "Not focused on competitors or on esports-specific fit." },
  { name: "Team psychologists", does: "Staff at top organizations such as Tundra and Natus Vincere.", missing: "Only for players on those rosters." },
  { name: "GetGud", does: "Matches players to licensed clinicians and certified coaches who know esports.", missing: "Prototype stage. Sample providers only.", us: true },
];

export default function Research() {
  const { account } = useStore();
  const next = useNextStep();

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page className="max-w-3xl">
        {/* Intro */}
        <p className="hud text-primary">The case for GetGud</p>
        <h1 className="mt-2 text-3xl uppercase leading-[1.05] sm:text-5xl">Players are struggling, and the help that exists was not built for them.</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          These figures come from published studies and public reporting. Samples in esports research are still small, so read them as signals. Each one links to its source.
        </p>

        {/* Scoreboard of stats */}
        <div className="mt-8 grid grid-cols-2 gap-px border border-border bg-border">
          {STATS.map((x) => (
            <div key={x.n + x.t} className="flex flex-col bg-card p-4">
              <span className="font-display text-3xl font-bold tabnum text-primary sm:text-4xl">{x.n}</span>
              <p className="mt-2 flex-1 text-sm text-foreground/90">{x.t}</p>
              <Src list={[x.s]} className="mt-3" />
            </div>
          ))}
        </div>

        {/* Stressors */}
        <section className="mt-14">
          <H2 kicker="01 · The pressure">What the research says stresses players</H2>
          <div className="space-y-4 text-foreground/90">
            <p>
              In a study of 313 student competitors, esports stressors predicted worse sleep, burnout, and social anxiety, and each of those predicted worse mental health. Reviews find that losing and pressure to perform are the most common stressors, with team communication close behind. Our questionnaire asks about these directly.
            </p>
            <Src list={[S.smith22, S.smith19, S.leis, S.poulus]} />
            <blockquote className="border-l-2 border-primary pl-4 text-foreground">
              Players have also said so in public. Overwatch pro EFFECT retired in 2019 citing mental health, and League of Legends pro Danny stepped away before the 2022 LCS finals.
            </blockquote>
            <Src list={[S.espn, S.sportsnaut]} />
          </div>
        </section>

        {/* Gap */}
        <section className="mt-14">
          <H2 kicker="02 · The gap">What exists today</H2>
          <ul className="divide-y border-y">
            {OPTIONS.map((o) => (
              <li key={o.name} className={cn("grid gap-1 py-4 sm:grid-cols-[180px_1fr_1fr] sm:gap-4", o.us && "-mx-3 border-l-2 border-primary bg-lime-soft px-3")}>
                <p className={cn("font-display font-semibold uppercase", o.us && "text-primary")}>{o.name}</p>
                <p className="text-sm text-foreground/90">{o.does}</p>
                <p className="text-sm text-muted-foreground"><span className="hud mr-1 sm:hidden">Missing:</span>{o.missing}</p>
              </li>
            ))}
          </ul>
          <Src list={[S.betterhelp, S.talkspace, S.healthygamer, S.takethis, S.tundra]} className="mt-3" />
        </section>

        {/* Every question */}
        <section className="mt-14" id="questions">
          <H2 kicker="03 · The questionnaire">Why each question exists</H2>
          <p className="mb-4 text-muted-foreground">
            Every answer either rules providers in or out, moves the score, or goes to the provider you book. Nothing is collected for its own sake.
          </p>
          <div className="mb-3 flex flex-wrap gap-2 text-xs">
            {(["Filter", "Score", "Context"] as const).map((e) => (
              <span key={e} className={cn("border px-1.5 py-0.5 font-display uppercase tracking-wider", EFFECT_STYLE[e])}>
                {e}: {e === "Filter" ? "rules providers in or out" : e === "Score" ? "moves the ranking" : "goes to your provider only"}
              </span>
            ))}
          </div>
          <ol className="divide-y border-y">
            {Object.entries(WHY).map(([k, r]) => (
              <li key={k} className="py-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-bold">{r.question}</p>
                  <span className={cn("shrink-0 border px-1.5 py-0.5 font-display text-[10px] uppercase tracking-wider", EFFECT_STYLE[r.effect])}>{r.effect}</span>
                </div>
                <p className="mt-1 text-sm text-foreground/90">{r.does}</p>
                {r.sources.length > 0 && <Src list={r.sources} className="mt-1.5" />}
              </li>
            ))}
          </ol>
        </section>

        {/* Weights */}
        <section className="mt-14">
          <H2 kicker="04 · The score">How the score is weighted</H2>
          <ul className="space-y-2.5 border border-border bg-card p-4">
            {(Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).map((k) => (
              <li key={k} className="grid grid-cols-[130px_1fr_40px] items-center gap-3 text-sm">
                <span>{WEIGHT_LABEL[k]}</span>
                <span className="h-2 bg-border"><span className="block h-full bg-primary" style={{ width: `${(WEIGHTS[k] / 40) * 100}%` }} /></span>
                <span className="text-right font-display font-bold tabnum">{WEIGHTS[k]}%</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-foreground/90">
            Specialty match carries the most weight because it has the strongest evidence behind it, and esports experience is second because it is what no general directory offers. Availability and cost are practical barriers rather than quality signals, so they sit lower, and preferences are last because the research shows they help without being required.
          </p>
          <p className="mt-3 text-foreground/90">
            The weights are a design decision informed by that evidence rather than a measured optimum. Every provider profile shows its points breakdown, so a player can see exactly why someone ranked where they did. Our testing question is whether the default order matches what players would actually choose.
          </p>
        </section>

        {/* Why it works this way */}
        <section className="mt-14">
          <H2 kicker="05 · The rules">Why the matching works the way it does</H2>
          <div className="space-y-4 text-foreground/90">
            <p>
              <b className="text-foreground">Fit matters.</b> Across 53 studies and more than 16,000 clients, people whose preferences were accommodated dropped out less and did better. A separate analysis of 295 studies found the client-therapist relationship is one of the most reliable predictors of outcome.
            </p>
            <Src list={[S.swift, S.fluckiger]} />
            <p>
              <b className="text-foreground">Some rules never bend.</b> A therapist can only see clients where they are licensed, though psychologists in the PSYPACT compact can work across member states. A Certified Mental Performance Consultant can train focus and composure and is not allowed to diagnose or treat a mental health condition. So licensing, language, format, and type of care are filters. Everything else is a weighted score.
            </p>
            <Src list={[S.aasp, S.psypact]} />
          </div>
        </section>

        {/* Beyond the class */}
        <section className="mt-14">
          <H2 kicker="06 · The business">How GetGud would work beyond this class</H2>
          <dl className="divide-y border-y">
            {[
              ["Who it is for first", "Professional and competitive players, including collegiate rosters, where the pressure is highest and support is thinnest. A broader gaming audience can follow once the provider network exists."],
              ["What is free and what is paid", "Creating an account, answering the questionnaire, and seeing ranked matches are free. Players pay only for booked sessions, at the provider's own rate — or nothing, if their org or school has a partnership and they enter its code."],
              ["How it could earn", "Partnership subscriptions from orgs and collegiate programs, plus a commission on paid sessions, which lets providers join without an upfront charge while the network is small. A listing fee becomes plausible once the platform has an audience providers want to reach. None of these rates are settled; they are options rather than features of this prototype."],
              ["First partners", "Universities with esports programs and psychology or counseling departments are a natural starting point: players, providers in training, and a partnership budget all sit on one campus."],
            ].map(([t, d]) => (
              <div key={t} className="grid gap-1 py-4 sm:grid-cols-[200px_1fr] sm:gap-4">
                <dt className="font-display font-semibold uppercase">{t}</dt>
                <dd className="text-foreground/90">{d}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-12">
          <Button asChild size="lg" className={primaryBtn}>
            <Link to={account ? next : "/signup"}>
              {account ? (next === "/matches" ? "Back to my matches" : "Continue") : "Try GetGud — free"} <ArrowRight className="size-5" />
            </Link>
          </Button>
        </div>
      </Page>
      <Footer />
    </div>
  );
}
