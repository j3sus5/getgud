/* Step 2 — Sign up (simulated: saved in this browser only). Step 3 — Account created → prompt for preferences. */
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Clock, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, PrivacyNote } from "@/components/gg/form";
import { Stepper } from "@/components/gg/stepper";
import { Footer, Navbar, Page } from "@/components/gg/shell";
import { Mark } from "@/components/gg/brand";
import { useStore } from "@/lib/store";
import { api } from "@/lib/db";
import { cn } from "@/lib/utils";

const inputCls = "h-12 rounded-none border-border bg-card text-base";
export const primaryBtn = "notch h-13 w-full rounded-none font-display text-base font-bold uppercase tracking-wider";

function ErrorNote({ children }: { children: React.ReactNode }) {
  return <div role="alert" className="border-l-2 border-amber bg-amber-soft px-3 py-2 text-sm text-amber">{children}</div>;
}

export function Signup() {
  const { signUp } = useStore();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", handle: "", email: "", pw: "" });
  const [err, setErr] = useState<{ msg: string; field?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setF({ ...f, [k]: e.target.value });
    if (err?.field === k) setErr(null);
  };
  // Tell people right away (on leaving the field) if the email is already registered.
  const checkEmail = () => {
    if (f.email.trim() && api.emailTaken(f.email)) setErr({ msg: "An account with this email already exists.", field: "email" });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await signUp({ name: f.name, handle: f.handle, email: f.email, password: f.pw });
    setBusy(false);
    if (r.error) return setErr({ msg: r.error, field: r.field });
    nav("/welcome");
  };
  const taken = err?.field === "email" && err.msg.startsWith("An account");
  const bad = (k: string) => (err?.field === k ? "border-amber" : "");

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page>
        <Stepper current={0} />
        <h1 className="text-3xl uppercase">Create your account</h1>
        <p className="mt-2 text-muted-foreground">
          Free. No card. Takes 20 seconds. Already have one?{" "}
          <Link to="/signin" className="font-bold text-primary underline underline-offset-2">Sign in</Link>
        </p>
        <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" htmlFor="name">
              <Input id="name" autoComplete="given-name" className={cn(inputCls, bad("name"))} value={f.name} onChange={set("name")} />
            </Field>
            <Field label="Gamertag" htmlFor="handle">
              <Input id="handle" autoComplete="nickname" className={cn(inputCls, bad("handle"))} value={f.handle} onChange={set("handle")} placeholder="e.g. kaiz" />
            </Field>
          </div>
          <Field label="Email" htmlFor="email" hint="For booking confirmations and reminders only.">
            <Input id="email" type="email" autoComplete="email" inputMode="email" className={cn(inputCls, bad("email"))} value={f.email} onChange={set("email")} onBlur={checkEmail} aria-invalid={err?.field === "email"} />
          </Field>
          <Field label="Password" htmlFor="pw">
            <Input id="pw" type="password" autoComplete="new-password" className={cn(inputCls, bad("pw"))} value={f.pw} onChange={set("pw")} placeholder="8+ characters" />
          </Field>
          {err && (
            <ErrorNote>
              {err.msg}
              {taken && (
                <>
                  {" "}
                  <Link to="/signin" state={{ email: f.email }} className="font-bold text-foreground underline underline-offset-2">Sign in instead</Link>
                </>
              )}
            </ErrorNote>
          )}
          <Button type="submit" size="lg" className={primaryBtn} disabled={busy}>
            {busy ? "Creating account…" : <>Create account <ArrowRight className="size-5" /></>}
          </Button>
          <PrivacyNote>Your account is private. Your team, coach, and org can't see that you signed up.</PrivacyNote>
        </form>
      </Page>
      <Footer />
    </div>
  );
}

/** Sign in for returning players. Afterwards: back to the page they were trying to open, or their next step. */
export function Signin() {
  const { signIn } = useStore();
  const nav = useNavigate();
  const loc = useLocation() as { state?: { email?: string; from?: string } };
  const [email, setEmail] = useState(loc.state?.email ?? "");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await signIn(email, pw);
    setBusy(false);
    if (r.error) return setErr(r.error);
    nav(loc.state?.from || "/continue", { replace: true });
  };

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <Page>
        <p className="hud text-primary">Welcome back</p>
        <h1 className="mt-1 text-3xl uppercase">Sign in</h1>
        <p className="mt-2 text-muted-foreground">
          Pick up where you left off. New here?{" "}
          <Link to="/signup" className="font-bold text-primary underline underline-offset-2">Create an account</Link>
        </p>
        {loc.state?.from && <p className="mt-4 border border-border bg-card px-3 py-2 text-sm text-muted-foreground">Sign in to keep going.</p>}
        <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
          <Field label="Email" htmlFor="si-email">
            <Input id="si-email" type="email" autoComplete="email" inputMode="email" className={inputCls} value={email} onChange={(e) => { setEmail(e.target.value); setErr(""); }} autoFocus={!email} />
          </Field>
          <Field label="Password" htmlFor="si-pw">
            <Input id="si-pw" type="password" autoComplete="current-password" className={inputCls} value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} autoFocus={!!email} />
          </Field>
          {err && <ErrorNote>{err}</ErrorNote>}
          <Button type="submit" size="lg" className={primaryBtn} disabled={busy}>
            {busy ? "Signing in…" : <>Sign in <ArrowRight className="size-5" /></>}
          </Button>
          <p className="text-xs text-muted-foreground">
            Prototype: accounts are saved in this browser on this device, so sign in on the same browser you signed up with.
          </p>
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
