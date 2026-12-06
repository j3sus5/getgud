/* Step 7 — Provider profile. Calm and readable: trust cues (verified credentials, licence, privacy),
   match breakdown, and one clear action. */
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BadgeCheck, CalendarDays, Gamepad2, Languages, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer, Navbar, Page } from "@/components/gg/shell";
import { KindBadge, MatchRing, ProviderAvatar } from "@/components/gg/provider-card";
import { PrivacyNote } from "@/components/gg/form";
import { primaryBtn } from "./Signup";
import { useStore } from "@/lib/store";
import { CONCERNS, FORMATS, GAMES, LANGS, STATE_NAME, TIMES, byId, tzLabel } from "@/lib/data";
import { WEIGHTS, WEIGHT_LABEL, careMode, exclusion, fmtD, fmtH, nextOpen, openBuckets, priceLine, score } from "@/lib/match";

export default function Provider() {
  const { id } = useParams();
  const p = byId(id ?? "");
  const { answers: a } = useStore();
  if (!p) return <Navigate to="/matches" replace />;
  const cm = careMode(a);
  const r = score(p, a, cm.mode);
  const ex = exclusion(p, a, cm.mode);
  const n = nextOpen(p, a);
  const open = openBuckets(p, a);
  const licence =
    p.kind === "perf"
      ? "Certified Mental Performance Consultant (CMPC). Coaching, not therapy — no state licence needed."
      : `Licensed in ${p.states.map((s) => STATE_NAME[s]).join(", ")}${p.psypact ? ", plus PSYPACT telehealth states" : ""}.`;

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page className="pb-28 md:pb-16">
        <Link to="/matches" className="hud inline-flex items-center gap-1 hover:text-foreground"><ArrowLeft className="size-3.5" /> All matches</Link>

        {/* Header */}
        <div className="mt-4 flex items-start gap-4">
          <ProviderAvatar p={p} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="hud">{p.cls}</p>
            <h1 className="mt-1 text-2xl sm:text-3xl">{p.name}</h1>
            <p className="text-sm text-muted-foreground">{p.cred} · {p.pronouns}</p>
            <div className="mt-1.5"><KindBadge p={p} /></div>
          </div>
          {!ex && <MatchRing value={r.total} />}
        </div>

        {ex && <p className="mt-4 border-l-2 border-amber bg-amber-soft px-3 py-2 text-sm text-amber">Not in your matches: {ex}</p>}

        {/* Why this match */}
        {!ex && (
          <div className="mt-5 border border-border bg-card p-4">
            <p className="hud text-primary">Why this match</p>
            <p className="mt-1 text-foreground">{r.whyLine}</p>
            <ul className="mt-4 space-y-2">
              {(Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).map((k) => (
                <li key={k} className="grid grid-cols-[120px_1fr_36px] items-center gap-3 text-sm">
                  <span className="text-muted-foreground">{WEIGHT_LABEL[k]}</span>
                  <span className="h-1.5 bg-border"><span className="block h-full bg-primary" style={{ width: `${Math.round(r.parts[k] * 100)}%` }} /></span>
                  <span className="text-right tabnum text-muted-foreground">{Math.round(r.parts[k] * WEIGHTS[k])}</span>
                </li>
              ))}
            </ul>
            {r.minus.length > 0 && <p className="mt-3 text-sm text-amber">Heads up: {r.minus.join(" · ")}</p>}
          </div>
        )}

        {/* About */}
        <section className="mt-7 space-y-3">
          <h2 className="text-lg uppercase">About</h2>
          <p className="text-foreground">{p.bio}</p>
          <p className="text-muted-foreground">{p.approach}</p>
        </section>

        <section className="mt-7">
          <h2 className="mb-3 text-lg uppercase">Specialties</h2>
          <div className="flex flex-wrap gap-2">
            {p.spec.map((s) => (
              <span key={s} className={"border px-2.5 py-1 text-sm " + (a.concerns.includes(s) ? "border-primary bg-lime-soft text-foreground" : "border-border text-muted-foreground")}>
                {CONCERNS[s]}
              </span>
            ))}
          </div>
        </section>

        {/* Details as a definition list — easy to scan */}
        <dl className="mt-7 divide-y border-y text-sm">
          {[
            [Gamepad2, "Games", p.games.length ? p.games.map((g) => GAMES[g]).join(", ") : "Works across all titles"],
            [CalendarDays, "Availability", `${open.map((t) => TIMES[t]).join(", ")} (${tzLabel(a.state)})`],
            [Video, "Sessions", p.formats.map((f) => FORMATS[f]).join(" · ") + " · 50 min"],
            [Languages, "Languages", p.langs.map((l) => LANGS[l]).join(", ")],
          ].map(([Icon, k, v]) => {
            const I = Icon as typeof Video;
            return (
              <div key={k as string} className="grid grid-cols-[24px_100px_1fr] gap-2 py-3">
                <I className="size-4 text-muted-foreground" />
                <dt className="text-muted-foreground">{k as string}</dt>
                <dd>{v as string}</dd>
              </div>
            );
          })}
        </dl>

        {/* Trust */}
        <div className="mt-7 space-y-3">
          <div className="flex items-start gap-2 border border-border bg-card px-3 py-2.5 text-sm">
            <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <span><b>Credentials verified by GetGud.</b> <span className="text-muted-foreground">{licence} {p.yrs} years in practice.</span></span>
          </div>
          <PrivacyNote />
        </div>

        {/* Action — sticky on phones */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background p-3 md:static md:mt-8 md:border-0 md:bg-transparent md:p-0">
          <div className="mx-auto flex max-w-xl items-center gap-3">
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-bold">{priceLine(p, a)}</p>
              <p className="truncate text-muted-foreground">{n ? `Next: ${fmtD(n.d, true)}, ${fmtH(n.h)}` : "Full for 2 weeks"}</p>
            </div>
            {ex ? (
              <Button size="lg" className={primaryBtn + " w-auto px-6"} disabled>Not available</Button>
            ) : (
              <Button asChild size="lg" className={primaryBtn + " w-auto px-6"}>
                <Link to={`/book/${p.id}`}>See times <ArrowRight className="size-5" /></Link>
              </Button>
            )}
          </div>
        </div>
      </Page>
      <Footer />
    </div>
  );
}
