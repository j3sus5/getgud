/* Step 6 — Matched providers. The showcase moment: top 3 dealt as swipeable game cards (Skiper 48).
   Below it, the full ranked list with simple filter chips, and the plain-English matching rules. */
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Info, Pencil } from "lucide-react";
import { Carousel_002 } from "@/components/ui/skiper-ui/skiper48";
import { ProviderCard } from "@/components/gg/provider-card";
import { Chip } from "@/components/gg/form";
import { Footer, Navbar, Page } from "@/components/gg/shell";
import { useStore } from "@/lib/store";
import { WEIGHTS, WEIGHT_LABEL, covered, openBuckets, runMatch } from "@/lib/match";
import { tzLabel } from "@/lib/data";

type Filter = "budget" | "game" | "times";

export default function Matches() {
  const { answers: a, account } = useStore();
  const { cm, ranked, excluded } = useMemo(() => runMatch(a), [a]);
  const [filters, setFilters] = useState<Filter[]>([]);
  const [showEx, setShowEx] = useState(false);
  const [showHow, setShowHow] = useState(false);

  const toggle = (f: Filter) => setFilters((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]));
  const list = ranked.filter((r) => {
    if (filters.includes("budget") && !covered(a) && r.p.price > a.budget) return false;
    if (filters.includes("game") && r.parts.scene < 0.6) return false;
    if (filters.includes("times") && a.times.length && !a.times.some((t) => openBuckets(r.p, a).includes(t))) return false;
    return true;
  });
  const top = ranked.slice(0, 3);

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page wide>
        <div className="mx-auto max-w-xl md:max-w-none">
          <p className="hud text-primary">Matchmaking complete</p>
          <h1 className="mt-1 text-3xl uppercase sm:text-4xl">
            {account?.handle ? `${account.handle}, your` : "Your"} top {Math.min(3, ranked.length)}
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            {cm.why} Times are in {tzLabel(a.state)}.
            {covered(a) && <b className="text-primary"> Sessions are covered by your org.</b>}
          </p>
        </div>

        {ranked.length === 0 ? (
          <div className="mx-auto mt-8 max-w-xl border border-border bg-card p-5">
            <h2 className="text-xl">No one fits every filter yet</h2>
            <p className="mt-2 text-muted-foreground">
              Most often this means no licensed clinician on GetGud can see clients in your state yet. Try adding text chat or phone, or set "Type of care" to "Not sure".
            </p>
            <Link className="mt-3 inline-flex items-center gap-1 text-primary underline" to="/q/career"><Pencil className="size-4" /> Edit answers</Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-10 md:grid-cols-[360px_1fr] md:items-start">
            {/* Showcase: swipeable card deck */}
            <div className="min-w-0 overflow-x-clip py-2 md:sticky md:top-20">
              <Carousel_002
                slides={top.map((r, i) => <ProviderCard key={r.p.id} r={r} a={a} rank={i + 1} className="min-h-[420px]" />)}
              />
              <p className="hud mt-1 text-center">Swipe to compare · tap a card to open</p>
            </div>

            {/* Full ranked list */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="hud mr-1">Filter</span>
                <Chip on={filters.includes("budget")} onClick={() => toggle("budget")}>{covered(a) ? "Covered" : `Under $${a.budget}`}</Chip>
                <Chip on={filters.includes("game")} onClick={() => toggle("game")}>Knows my game</Chip>
                <Chip on={filters.includes("times")} onClick={() => toggle("times")}>Open when I'm free</Chip>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <p className="hud">All matches · {list.length}</p>
                <Link to="/q/career" className="hud inline-flex items-center gap-1 hover:text-foreground"><Pencil className="size-3.5" /> Edit answers</Link>
              </div>
              <div className="mt-3 grid gap-3 lg:grid-cols-2">
                {list.map((r) => (
                  <ProviderCard key={r.p.id} r={r} a={a} rank={ranked.indexOf(r) + 1} compact />
                ))}
                {!list.length && <p className="text-muted-foreground">No matches with these filters. Turn one off.</p>}
              </div>

              {/* Ruled out, with reasons — transparency builds trust */}
              {excluded.length > 0 && (
                <div className="mt-6 border-t pt-4">
                  <button className="flex w-full items-center justify-between text-left" onClick={() => setShowEx(!showEx)} aria-expanded={showEx}>
                    <span className="text-sm text-muted-foreground">{excluded.length} provider{excluded.length > 1 ? "s" : ""} ruled out by your answers</span>
                    <ChevronDown className={"size-4 text-muted-foreground " + (showEx ? "rotate-180" : "")} />
                  </button>
                  {showEx && (
                    <ul className="mt-3 space-y-1.5 text-sm">
                      {excluded.map(({ p, reason }) => (
                        <li key={p.id} className="flex justify-between gap-3 border-b border-border/60 pb-1.5">
                          <span>{p.name}</span>
                          <span className="text-right text-muted-foreground">{reason}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* How matching works, in plain English */}
              <div className="mt-4 border-t pt-4">
                <button className="flex w-full items-center justify-between text-left" onClick={() => setShowHow(!showHow)} aria-expanded={showHow}>
                  <span className="flex items-center gap-2 text-sm text-muted-foreground"><Info className="size-4" /> How we matched you</span>
                  <ChevronDown className={"size-4 text-muted-foreground " + (showHow ? "rotate-180" : "")} />
                </button>
                {showHow && (
                  <div className="mt-3 space-y-3 text-sm text-muted-foreground">
                    <p>
                      <b className="text-foreground">First we filter.</b> We hide anyone not licensed in your state, anyone who doesn't speak your language or offer your session types, and coaches if your answers call for a licensed clinician.
                    </p>
                    <p><b className="text-foreground">Then we score out of 100:</b></p>
                    <ul className="space-y-1.5">
                      {(Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).map((k) => (
                        <li key={k} className="flex items-center gap-3">
                          <span className="w-36 shrink-0 text-foreground">{WEIGHT_LABEL[k]}</span>
                          <span className="h-1.5 bg-primary" style={{ width: `${WEIGHTS[k] * 2}%` }} />
                          <span className="tabnum">{WEIGHTS[k]}%</span>
                        </li>
                      ))}
                    </ul>
                    <p>No AI, no hidden ranking. You always choose who to book.</p>
                    <Link to="/research" className="inline-flex items-center gap-1 text-primary underline underline-offset-2">The research behind each question and weight</Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </Page>
      <Footer />
    </div>
  );
}
