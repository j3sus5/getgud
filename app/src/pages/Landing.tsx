/* Step 1 — Landing. The only "flashy" screen: Skiper 28 perspective text is the hero. */
import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, Building2, Plane, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skiper28 } from "@/components/ui/skiper-ui/skiper28";
import { Footer, Navbar } from "@/components/gg/shell";
import { ProviderCard } from "@/components/gg/provider-card";
import { PROVIDERS } from "@/lib/data";
import { DEFAULT_ANSWERS } from "@/lib/answers";
import { score } from "@/lib/match";
import { useNextStep } from "@/lib/store";

const THOUGHTS = [
  "Missed the clutch.",
  "Chat's calling me washed.",
  "Coach says reset. Reset how?",
  "Flight's at 6 a.m.",
  "Scrims till 2. Again.",
  "If we drop this map we're out.",
  "Can't tell the team.",
  "Can't tell anyone.",
];

function Hero() {
  const next = useNextStep();
  return (
    <section className="grid-bg relative border-b">
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-12 sm:pb-20 sm:pt-20">
        <p className="hud mb-5 inline-flex items-center gap-2 border border-border bg-card px-2.5 py-1.5">
          <span className="size-1.5 bg-primary" /> For pro & competitive esports players
        </p>
        <h1 className="max-w-3xl text-[44px] font-bold uppercase leading-[0.95] sm:text-7xl">
          Your coach fixes your aim.
          <br />
          <span className="text-primary">Who's got your head?</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">
          GetGud matches you with licensed therapists and mental performance coaches who know tilt, scrim burnout, and tournament pressure — and can see you from any hotel room.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="notch h-13 rounded-none px-7 font-display text-base font-bold uppercase tracking-wider">
            <Link to={next}>
              Get matched — free <ArrowRight className="size-5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-13 rounded-none border-line-strong bg-transparent px-6 font-display text-base font-semibold uppercase tracking-wider">
            {/* Plain href="#how" would be read as a route by the hash router, so scroll in JS instead. */}
            <a href="#/" onClick={(e) => { e.preventDefault(); document.getElementById("how")?.scrollIntoView({ behavior: "smooth" }); }}>How it works</a>
          </Button>
        </div>
        <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-1.5"><BadgeCheck className="size-4 text-primary" /> Verified credentials</li>
          <li className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-primary" /> Never shared with your team</li>
          <li className="flex items-center gap-1.5"><Plane className="size-4 text-primary" /> Virtual by default</li>
        </ul>
        <p className="hud mt-12 hidden sm:block">Scroll — this is what a loss sounds like from the inside ↓</p>
      </div>
    </section>
  );
}

export default function Landing() {
  const next = useNextStep();
  const demoA = { ...DEFAULT_ANSWERS(), state: "TX", games: ["valorant" as const], level: "varsity" as const, concerns: ["tilt" as const, "perf" as const], top: "tilt" as const, times: ["late" as const] };
  const sample = score(PROVIDERS[0], demoA, "either");

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Skiper28 top={<Hero />}>
        {THOUGHTS.map((t) => (
          <p key={t} className="mb-6">{t}</p>
        ))}
      </Skiper28>

      {/* The gap: split statement, not a card grid */}
      <section className="border-y bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-[1fr_1.2fr] md:items-center">
          <h2 className="text-3xl uppercase sm:text-4xl">
            You carry it alone<span className="text-primary">.</span>
            <br />
            You don't have to.
          </h2>
          <div className="space-y-4 text-muted-foreground">
            <p>
              Your team has a coach for comps, an analyst for VODs, and a manager for travel. Almost nobody has someone for the part where you can't sleep before playoffs, or where losing a scrim ruins the whole week.
            </p>
            <p className="text-foreground">
              GetGud providers are licensed clinicians and certified performance coaches who already speak esports. No explaining what an IGL is.
            </p>
            <Link to="/research" className="hud inline-flex items-center gap-1.5 text-primary hover:text-foreground">
              78.7% of pro FPS players screened for anxiety or depression — see the research <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works: a vertical "match timeline" */}
      <section id="how" className="mx-auto w-full max-w-6xl scroll-mt-16 px-4 py-16">
        <div className="grid gap-10 md:grid-cols-[1fr_1fr]">
          <div>
            <p className="hud mb-2 text-primary">How it works</p>
            <h2 className="mb-8 text-3xl uppercase">Queue up in 3 minutes</h2>
            <ol className="relative space-y-7 border-l border-border pl-6">
              {[
                ["Make a free account", "Name, gamertag, email. No card."],
                ["Answer the ready check", "Where you are, when you're free, what you play, what's weighing on you."],
                ["Get your matches", "Ranked by fit, each with a plain reason why. You choose — nothing is auto-assigned."],
                ["Book a virtual session", "Video, phone, or text chat, around your scrim block and travel."],
              ].map(([t, d], i) => (
                <li key={t} className="relative">
                  <span className="absolute -left-[31px] top-0.5 grid size-3.5 place-items-center bg-background">
                    <span className={i === 0 ? "size-2.5 bg-primary" : "size-2.5 border border-line-strong"} />
                  </span>
                  <h3 className="font-display text-lg uppercase">{t}</h3>
                  <p className="text-muted-foreground">{d}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="md:pt-14">
            <p className="hud mb-3">A real match card looks like this</p>
            <div className="pointer-events-none max-w-sm">
              <ProviderCard r={sample} a={demoA} rank={1} />
            </div>
          </div>
        </div>
      </section>

      {/* Business model, shown quietly: free for players, covered by orgs */}
      <section className="border-y">
        <div className="mx-auto grid max-w-6xl md:grid-cols-2">
          <div className="border-b p-6 md:border-b-0 md:border-r md:p-10">
            <p className="hud mb-2">Players</p>
            <p className="font-display text-4xl font-bold text-primary">$0</p>
            <p className="mt-2 text-muted-foreground">to sign up, answer the questions, and browse every provider. You only pay when you book — and your org may already cover it.</p>
          </div>
          <div className="p-6 md:p-10">
            <p className="hud mb-2 flex items-center gap-2"><Building2 className="size-4" /> Orgs & collegiate programs</p>
            <p className="font-display text-2xl font-bold">One partnership. Every player covered.</p>
            <p className="mt-2 text-muted-foreground">Teams buy seats; players enter a code and just show up. Staff never see what anyone talks about.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <div className="notch flex flex-col items-start gap-5 bg-primary p-7 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <h2 className="text-3xl uppercase">Ready up.</h2>
          <Button asChild size="lg" className="h-13 rounded-none bg-background px-7 font-display text-base font-bold uppercase tracking-wider text-foreground hover:bg-background/90">
            <Link to={next}>Get matched — free <ArrowRight className="size-5" /></Link>
          </Button>
        </div>
      </section>
      <Footer />
    </div>
  );
}
