/* Step 2 — Sign up (simulated: saved in this browser only). Step 3 — Account created → prompt for preferences. */
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Clock, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, PrivacyNote } from "@/components/gg/form";
import { Stepper } from "@/components/gg/stepper";
import { Footer, Navbar, Page } from "@/components/gg/shell";
import { Mark } from "@/components/gg/brand";
import { useStore } from "@/lib/store";

const inputCls = "h-12 rounded-none border-border bg-card text-base";
export const primaryBtn = "notch h-13 w-full rounded-none font-display text-base font-bold uppercase tracking-wider";

export function Signup() {
  const { signUp } = useStore();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", handle: "", email: "", pw: "" });
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !f.handle.trim()) return setErr("Add your first name and gamertag.");
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr("That email doesn't look right.");
    if (f.pw.length < 8) return setErr("Use at least 8 characters for your password.");
    signUp({ name: f.name.trim(), handle: f.handle.trim(), email: f.email.trim() });
    nav("/welcome");
  };

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page>
        <Stepper current={0} />
        <h1 className="text-3xl uppercase">Create your account</h1>
        <p className="mt-2 text-muted-foreground">Free. No card. Takes 20 seconds.</p>
        <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" htmlFor="name">
              <Input id="name" autoComplete="given-name" className={inputCls} value={f.name} onChange={set("name")} />
            </Field>
            <Field label="Gamertag" htmlFor="handle">
              <Input id="handle" autoComplete="nickname" className={inputCls} value={f.handle} onChange={set("handle")} placeholder="e.g. kaiz" />
            </Field>
          </div>
          <Field label="Email" htmlFor="email" hint="For booking confirmations and reminders only.">
            <Input id="email" type="email" autoComplete="email" inputMode="email" className={inputCls} value={f.email} onChange={set("email")} />
          </Field>
          <Field label="Password" htmlFor="pw">
            <Input id="pw" type="password" autoComplete="new-password" className={inputCls} value={f.pw} onChange={set("pw")} placeholder="8+ characters" />
          </Field>
          {err && <p role="alert" className="border-l-2 border-amber bg-amber-soft px-3 py-2 text-sm text-amber">{err}</p>}
          <Button type="submit" size="lg" className={primaryBtn}>
            Create account <ArrowRight className="size-5" />
          </Button>
          <PrivacyNote>Your account is private. Your team, coach, and org can't see that you signed up.</PrivacyNote>
        </form>
      </Page>
      <Footer />
    </div>
  );
}

export function Welcome() {
  const { account } = useStore();
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page>
        <Stepper current={1} />
        <div className="notch border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <Mark className="size-10" />
            <div>
              <p className="hud text-primary">Account created</p>
              <h1 className="text-2xl">GG, {account?.handle || "player"}.</h1>
            </div>
          </div>
          <p className="mt-4 text-muted-foreground">
            Now the ready check: two short parts so we can find people who actually fit you. Your answers decide who you see — nothing is auto-assigned.
          </p>
        </div>

        <ol className="mt-6 divide-y border-y">
          {[
            ["01", "About you", "Where you are, when you're free, what you can spend."],
            ["02", "Your game", "Titles, level, team, and what's weighing on you."],
          ].map(([n, t, d]) => (
            <li key={n} className="flex gap-4 py-4">
              <span className="font-display text-2xl font-bold text-muted-foreground tabnum">{n}</span>
              <div>
                <p className="font-display text-lg font-semibold uppercase">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5"><Clock className="size-4" /> About 3 minutes</span>
          <span className="flex items-center gap-1.5"><Lock className="size-4" /> Optional questions are marked</span>
        </p>
        <Button asChild size="lg" className={primaryBtn + " mt-6"}>
          <Link to="/q/personal">Start ready check <ArrowRight className="size-5" /></Link>
        </Button>
      </Page>
      <Footer />
    </div>
  );
}
