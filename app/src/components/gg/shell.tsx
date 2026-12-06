/* Navbar + footer. Footer layout adapted from Watermelon footer-1 (newsletter removed, crisis line added). */
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LifeBuoy, ShieldCheck } from "lucide-react";
import { startTransition, type ReactNode } from "react";
import { Logo } from "./brand";
import { Button } from "@/components/ui/button";
import { useNextStep, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function Navbar({ minimal = false }: { minimal?: boolean }) {
  const { account, signOut: endSession } = useStore();
  const next = useNextStep();
  const loc = useLocation();
  const nav = useNavigate();
  // React Router applies navigation as a transition. Ending the session in the same transition makes both land
  // in one render; otherwise the current page's "must be signed in" guard fires first and sends you to /signin.
  // Signing out keeps the account, answers, and bookings so you can sign back in.
  const signOut = () => startTransition(() => { nav("/"); endSession(); });
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-none">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Logo />
        {!minimal && (
          <nav className="flex items-center gap-3">
            {account ? (
              <>
                <span className="hud hidden sm:inline">Signed in as {account.handle}</span>
                <Button size="sm" onClick={signOut} className="notch-sm rounded-none font-display font-semibold uppercase tracking-wider">
                  Sign out
                </Button>
              </>
            ) : (
              <>
                {loc.pathname !== "/signin" && (
                  <Link to="/signin" className="hud px-1 py-2 hover:text-foreground">Sign in</Link>
                )}
                {loc.pathname !== "/signup" && (
                  <Button asChild size="sm" className="notch-sm rounded-none font-display font-semibold uppercase tracking-wider">
                    <Link to={next}>Get matched</Link>
                  </Button>
                )}
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}

export function Footer() {
  const next = useNextStep();
  return (
    <footer className="mt-auto border-t">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Mental health support built for esports players. Free to sign up and browse. Sessions are often covered by your org or school.
          </p>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" /> Your answers are private and never shared with your team.
          </p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="hud">Players</p>
          <Link className="block text-muted-foreground hover:text-foreground" to={next}>Get matched</Link>
          <Link className="block text-muted-foreground hover:text-foreground" to="/matches">Browse providers</Link>
          <Link className="block text-muted-foreground hover:text-foreground" to="/signin">Sign in</Link>
          <Link className="block text-muted-foreground hover:text-foreground" to="/research">The research</Link>
        </div>
        <div className="space-y-2 text-sm">
          <p className="hud">Need help now?</p>
          <p className="flex items-start gap-2 text-muted-foreground">
            <LifeBuoy className="mt-0.5 size-4 shrink-0 text-amber" />
            <span>
              In the US, call or text <a className="font-bold text-foreground underline" href="tel:988">988</a> any time. GetGud is not an emergency service.
            </span>
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-6xl border-t px-4 py-4 text-xs text-muted-foreground">
        Class prototype. All providers are fictional and bookings are simulated. Motion components by{" "}
        <a className="underline" href="https://skiper-ui.com" target="_blank" rel="noreferrer">Skiper UI</a>, UI primitives by{" "}
        <a className="underline" href="https://ui.watermelon.sh" target="_blank" rel="noreferrer">Watermelon UI</a>.
      </div>
    </footer>
  );
}

export function Page({ children, className, wide }: { children: ReactNode; className?: string; wide?: boolean }) {
  return <main className={cn("mx-auto w-full px-4 pb-16 pt-6", wide ? "max-w-6xl" : "max-w-xl", className)}>{children}</main>;
}
