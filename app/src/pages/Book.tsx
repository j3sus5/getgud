/* Steps 8 + 9 — Booking calendar → pick a time → book. Fully simulated: no payment is taken. */
import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Lock, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { ChipGroup, PrivacyNote } from "@/components/gg/form";
import { Footer, Navbar, Page } from "@/components/gg/shell";
import { ProviderAvatar } from "@/components/gg/provider-card";
import { primaryBtn } from "./Signup";
import { useStore } from "@/lib/store";
import { FORMATS, byId, tzLabel, type Format } from "@/lib/data";
import { careMode, covered, dkey, exclusion, fmtD, fmtH, nextDays, slotsFor } from "@/lib/match";
import { cn } from "@/lib/utils";

export default function Book() {
  const { id } = useParams();
  const p = byId(id ?? "");
  const { answers: a, taken: booked, book } = useStore();
  const nav = useNavigate();
  const [err, setErr] = useState("");
  const days = useMemo(() => nextDays(14), []);
  const openDays = useMemo(
    () => (p ? days.filter((d) => slotsFor(p, d, a, booked).some((s) => !s.taken)) : []),
    [p, days, a, booked],
  );
  const [day, setDay] = useState<Date | undefined>(() => openDays[0]);
  const [hour, setHour] = useState<number | null>(null);
  const defaultFmt: Format = p && p.formats.includes("video") && a.formats.includes("video") ? "video" : (p?.formats.find((f) => a.formats.includes(f)) ?? "video");
  const [fmt, setFmt] = useState<Format>(defaultFmt);
  const [note, setNote] = useState("");

  if (!p) return <Navigate to="/matches" replace />;
  // Ruled out by your answers (e.g. not licensed in your state)? Booking isn't allowed — back to their profile.
  if (exclusion(p, a, careMode(a).mode)) return <Navigate to={`/provider/${p.id}`} replace />;
  const slots = day ? slotsFor(p, day, a, booked) : [];
  const isCovered = covered(a);
  const fmtOptions = p.formats.map((f) => [f, FORMATS[f]] as [Format, string]);

  const confirm = () => {
    if (!day || hour == null) return;
    const r = book({ providerId: p.id, date: dkey(day), hour, format: fmt, covered: isCovered, price: isCovered ? 0 : p.price, note: note.trim() });
    if (r.error || !r.booking) { setErr(r.error ?? "Couldn't book that time."); setHour(null); return; }
    nav(`/confirmed/${r.booking.id}`);
  };

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page className="pb-32 md:pb-16">
        <Link to={`/provider/${p.id}`} className="hud inline-flex items-center gap-1 hover:text-foreground"><ArrowLeft className="size-3.5" /> {p.name}</Link>
        <div className="mt-3 flex items-center gap-3">
          <ProviderAvatar p={p} size="sm" />
          <div>
            <h1 className="text-2xl uppercase">Pick a time</h1>
            <p className="text-sm text-muted-foreground">50-minute session · times in {tzLabel(a.state)}</p>
          </div>
        </div>

        {/* 8. Calendar */}
        <section className="mt-6">
          <p className="hud mb-2">1 · Day</p>
          <div className="border border-border bg-card">
            <Calendar
              mode="single"
              selected={day}
              // Tapping the already-selected day would clear it (day-picker default); keep it selected instead.
              onSelect={(d) => { if (!d) return; setDay(d); setHour(null); }}
              disabled={(d) => !openDays.some((o) => dkey(o) === dkey(d))}
              startMonth={days[0]}
              endMonth={days[days.length - 1]}
              defaultMonth={openDays[0] ?? days[0]}
              showOutsideDays={false}
              className="mx-auto w-full bg-transparent p-2 [--cell-size:--spacing(11)]"
              classNames={{ root: "w-full", months: "w-full", month: "w-full gap-3", week: "flex w-full mt-1", weekdays: "flex w-full", weekday: "flex-1 text-muted-foreground text-xs font-display uppercase tracking-wider", day: "flex-1 aspect-square p-0.5" }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Faded days have no openings in the next two weeks.</p>
        </section>

        {/* 9. Time slots — adapted from Watermelon slot-picker's day/slot rows, static */}
        {day && (
          <section className="mt-6">
            <p className="hud mb-2">2 · Time on {fmtD(day)}</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map((s) => (
                <button
                  key={s.h}
                  type="button"
                  disabled={s.taken}
                  aria-pressed={hour === s.h}
                  onClick={() => { setHour(s.h); setErr(""); }}
                  className={cn(
                    "relative h-12 border font-display text-base font-semibold tabnum",
                    s.taken && "cursor-not-allowed border-border/50 text-muted-foreground/40 line-through",
                    !s.taken && hour !== s.h && "border-border bg-card hover:border-line-strong",
                    hour === s.h && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {fmtH(s.h)}
                  {s.pref && !s.taken && hour !== s.h && <span className="absolute right-1 top-1 size-1.5 bg-primary" title="In a time you said you're free" />}
                </button>
              ))}
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><span className="size-1.5 bg-primary" /> = a time you said you're usually free</p>
          </section>
        )}

        <section className="mt-6">
          <p className="hud mb-2">3 · Session type</p>
          <ChipGroup options={fmtOptions} value={fmt} onChange={setFmt} />
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><Video className="size-3.5" /> Virtual — join from anywhere, including the team hotel.</p>
        </section>

        <section className="mt-6">
          <p className="hud mb-2">4 · Anything they should know? <span className="normal-case tracking-normal">(optional)</span></p>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} rows={3} className="rounded-none border-border bg-card text-base" placeholder="e.g. Playoffs in two weeks. Mostly want help with tilt after losing pistol rounds." />
        </section>

        {/* Summary + simulated payment */}
        <section className="mt-6 border border-border bg-card p-4">
          <div className="flex justify-between text-sm"><span className="text-muted-foreground">Session</span><span>{day && hour != null ? `${fmtD(day, true)}, ${fmtH(hour)}` : "Pick a day and time"}</span></div>
          <div className="mt-1.5 flex justify-between text-sm"><span className="text-muted-foreground">Type</span><span>{FORMATS[fmt]} · 50 min</span></div>
          <div className="mt-3 flex items-baseline justify-between border-t pt-3">
            <span className="font-bold">{isCovered ? "Covered by your org" : "Session fee"}</span>
            <span className="font-display text-2xl font-bold tabnum">{isCovered ? "$0" : `$${p.price}`}</span>
          </div>
          <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0" />
            {isCovered
              ? "Billed to your program's partnership. Your org sees usage counts only — never names or notes."
              : "Prototype: no payment is taken. Free cancellation up to 24 hours before."}
          </p>
          {a.age === "u18" && <p className="mt-2 text-xs text-amber">Under 18: we'll email a guardian consent form before your first session.</p>}
        </section>
        {err && <p role="alert" className="mt-3 border-l-2 border-amber bg-amber-soft px-3 py-2 text-sm text-amber">{err}</p>}
        <div className="mt-3"><PrivacyNote /></div>

        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background p-3 md:static md:mt-6 md:border-0 md:p-0">
          <div className="mx-auto max-w-xl">
            <Button size="lg" className={primaryBtn} disabled={!day || hour == null} onClick={confirm}>
              {hour == null ? "Pick a time to book" : `Book ${fmtH(hour)}${isCovered ? " · $0" : ` · $${p.price}`}`}
            </Button>
          </div>
        </div>
      </Page>
      <Footer />
    </div>
  );
}
