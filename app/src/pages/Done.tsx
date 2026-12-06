/* Step 10 — Confirmation ("confirmation + reminder sent", simulated).
   Step 11 — You're all set: session details + what to expect. */
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, BellRing, CalendarPlus, Check, Mail, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer, Navbar, Page } from "@/components/gg/shell";
import { ProviderAvatar } from "@/components/gg/provider-card";
import { PrivacyNote } from "@/components/gg/form";
import { primaryBtn } from "./Signup";
import { useStore, type Booking } from "@/lib/store";
import { FORMATS, byId, tzLabel, userOffset } from "@/lib/data";
import { fmtD, fmtH, fromKey } from "@/lib/match";

function useBooking() {
  const { id } = useParams();
  const { bookings, account, answers } = useStore();
  const b = bookings.find((x) => x.id === id);
  return { b, p: b ? byId(b.providerId) : undefined, account, answers };
}

export function Confirmed() {
  const { b, p, account } = useBooking();
  if (!b || !p) return <Navigate to="/matches" replace />;
  const d = fromKey(b.date);
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page>
        <div className="flex flex-col items-center pt-6 text-center">
          <div className="notch grid size-20 place-items-center bg-primary">
            <Check className="size-10 text-primary-foreground" strokeWidth={3} />
          </div>
          <p className="hud mt-5 text-primary">Booking confirmed · {b.id}</p>
          <h1 className="mt-2 text-3xl uppercase">You're booked</h1>
          <p className="mt-2 text-muted-foreground">
            {fmtD(d)} at {fmtH(b.hour)} with {p.name}.
          </p>
        </div>

        <ul className="mt-8 divide-y border-y">
          <li className="flex items-center gap-3 py-4">
            <Mail className="size-5 text-primary" />
            <div className="flex-1">
              <p className="font-bold">Confirmation sent</p>
              <p className="text-sm text-muted-foreground">To {account?.email || "your email"}</p>
            </div>
            <Check className="size-5 text-primary" />
          </li>
          <li className="flex items-center gap-3 py-4">
            <BellRing className="size-5 text-primary" />
            <div className="flex-1">
              <p className="font-bold">Reminders set</p>
              <p className="text-sm text-muted-foreground">24 hours and 15 minutes before</p>
            </div>
            <Check className="size-5 text-primary" />
          </li>
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">Prototype: no real email or reminder is sent.</p>

        <Button asChild size="lg" className={primaryBtn + " mt-8"}>
          <Link to={`/all-set/${b.id}`}>Continue <ArrowRight className="size-5" /></Link>
        </Button>
      </Page>
      <Footer />
    </div>
  );
}

/** Builds a simple .ics so the session can be added to any calendar app. */
function icsHref(b: Booking, name: string, state: string) {
  const d = fromKey(b.date);
  const utcH = b.hour - userOffset(state);
  const start = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), utcH));
  const end = new Date(start.getTime() + 50 * 60000);
  const f = (x: Date) => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GetGud//EN", "BEGIN:VEVENT",
    `UID:${b.id}@getgud`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`,
    `SUMMARY:GetGud session with ${name}`, "DESCRIPTION:Join link appears in GetGud 10 minutes before.",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
}

export function AllSet() {
  const { b, p, answers } = useBooking();
  if (!b || !p) return <Navigate to="/matches" replace />;
  const d = fromKey(b.date);
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page>
        <p className="hud text-primary">Ready</p>
        <h1 className="mt-1 text-4xl uppercase">You're all set.</h1>
        <p className="mt-2 text-muted-foreground">Taking this step before it gets worse is the clutch play.</p>

        {/* Session ticket */}
        <div className="notch mt-6 border border-border bg-card">
          <div className="flex items-center gap-3 border-b p-4">
            <ProviderAvatar p={p} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-semibold">{p.name}</p>
              <p className="truncate text-xs text-muted-foreground">{p.cred}</p>
            </div>
            <span className="hud">{b.id}</span>
          </div>
          <dl className="grid grid-cols-2 gap-px bg-border text-sm">
            {[
              ["Date", fmtD(d, true)],
              ["Time", `${fmtH(b.hour)} · ${tzLabel(answers.state).replace(" time", "")}`],
              ["Type", `${FORMATS[b.format]} · 50 min`],
              ["Cost", b.covered ? "$0 · covered" : `$${b.price}`],
            ].map(([k, v]) => (
              <div key={k} className="bg-card p-4">
                <dt className="hud">{k}</dt>
                <dd className="mt-1 font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="p-4">
            <Button asChild variant="outline" className="h-11 w-full rounded-none border-line-strong bg-transparent">
              <a href={icsHref(b, p.name, answers.state)} download={`getgud-${b.id}.ics`}>
                <CalendarPlus className="size-4" /> Add to calendar
              </a>
            </Button>
          </div>
        </div>

        {/* What to expect: numbered timeline */}
        <section className="mt-8">
          <h2 className="text-lg uppercase">What to expect</h2>
          <ol className="mt-4 space-y-5">
            {[
              ["Before", `${p.name.startsWith("Dr.") ? "Dr. " + p.name.split(" ").pop() : p.name.split(" ")[0]} reads your answers so you don't have to repeat yourself. Nothing goes to your team.`],
              ["10 min before", "A join link appears here and in your email. Any quiet spot works — headphones help in a team house or hotel."],
              ["Session one", "Mostly getting to know you: what's going on, what \"better\" looks like, and a plan. You can skip any question."],
              ["After", "Book again if it clicked, or switch providers any time — no awkward conversation needed."],
            ].map(([k, v], i) => (
              <li key={k} className="grid grid-cols-[28px_1fr] gap-3">
                <span className="grid size-7 place-items-center border border-line-strong font-display text-sm font-bold">{i + 1}</span>
                <div>
                  <p className="font-display font-semibold uppercase">{k}</p>
                  <p className="text-sm text-muted-foreground">{v}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-8 space-y-3">
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><Video className="size-4" /> Need to move it? Reschedule free up to 24 hours before.</p>
          <PrivacyNote />
          <Button asChild size="lg" variant="outline" className="h-12 w-full rounded-none border-line-strong bg-transparent font-display uppercase tracking-wider">
            <Link to="/matches">Back to my matches</Link>
          </Button>
        </div>
      </Page>
      <Footer />
    </div>
  );
}
