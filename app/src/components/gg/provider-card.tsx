/* The game-style provider card: the piece the whole identity is built outward from.
   Layout: class label + match rating (top), initials avatar, name/credentials,
   "why this match" line, stat rows (like a player card), and tags. */
import { BadgeCheck, Gamepad2, Clock, Wallet, Video } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { GAMES, FORMATS, type Provider } from "@/lib/data";
import { fmtD, fmtH, nextOpen, priceLine, type MatchResult } from "@/lib/match";
import type { Answers } from "@/lib/answers";
import { initials } from "@/lib/data";
import { cn } from "@/lib/utils";

/* Illustrated portrait on a lime "character select" tile. Portraits are remixes of the CC0
   "Notionists" set by Zoish (https://heyzoish.gumroad.com/l/notionists) — drawings, not photos of real people.
   Falls back to initials if the image can't load. */
export function ProviderAvatar({ p, size = "md" }: { p: Provider; size?: "sm" | "md" | "lg" }) {
  const [broken, setBroken] = useState(false);
  const s = size === "lg" ? "size-24 text-3xl" : size === "sm" ? "size-11 text-base" : "size-16 text-xl";
  return (
    <div
      className={cn("notch-sm relative grid shrink-0 place-items-center overflow-hidden bg-primary font-display font-bold text-primary-foreground", s)}
      aria-hidden="true"
    >
      {broken ? (
        <span>{initials(p.name)}</span>
      ) : (
        <img
          src={`${import.meta.env.BASE_URL}img/providers/${p.id}.svg`}
          alt=""
          className="absolute inset-0 size-full translate-y-[6%] scale-[1.12] object-cover"
          onError={() => setBroken(true)}
          draggable={false}
        />
      )}
      <span className="absolute bottom-0 left-0 h-[3px] w-1/2 bg-background" />
    </div>
  );
}

export function KindBadge({ p }: { p: Provider }) {
  const label = p.kind === "perf" ? "Certified coach" : p.meds ? "Psychiatrist" : p.kind === "both" ? "Licensed + CMPC" : "Licensed clinician";
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
      <BadgeCheck className="size-3.5" /> Verified · {label}
    </span>
  );
}

export function MatchRing({ value }: { value: number }) {
  return (
    <div className="text-right leading-none">
      <div className="font-display text-3xl font-bold tabnum text-primary">{value}</div>
      <div className="hud mt-1">Match</div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 border-t py-2 text-sm">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <span className="hud w-[68px] shrink-0 pt-0.5">{label}</span>
      <span className="min-w-0 flex-1 text-foreground">{value}</span>
    </div>
  );
}

export function ProviderCard({
  r,
  a,
  rank,
  className,
  compact,
}: {
  r: MatchResult;
  a: Answers;
  rank?: number;
  className?: string;
  compact?: boolean;
}) {
  const p = r.p;
  const n = nextOpen(p, a);
  const games = p.games.length ? p.games.slice(0, 3).map((g) => GAMES[g]).join(", ") : "All titles";
  return (
    <Link
      to={`/provider/${p.id}`}
      className={cn(
        "notch group relative flex flex-col bg-card p-4 text-left no-underline outline-offset-4 transition-colors hover:bg-[#181d1a]",
        "border border-border",
        className,
      )}
    >
      {/* top strip */}
      <div className="mb-3 flex items-center justify-between">
        <span className="hud">
          {rank != null && <span className="mr-2 text-primary">#{rank}</span>}
          {p.cls}
        </span>
        <span className="hud">{p.yrs} yrs exp</span>
      </div>

      <div className="flex items-start gap-3">
        <ProviderAvatar p={p} />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg text-foreground">{p.name}</h3>
          <p className="truncate text-xs text-muted-foreground">{p.cred} · {p.pronouns}</p>
          <div className="mt-1"><KindBadge p={p} /></div>
        </div>
        <MatchRing value={r.total} />
      </div>

      {/* why this match */}
      <p className="mt-3 border-l-2 border-primary bg-lime-soft px-3 py-2 text-sm text-foreground">
        <span className="hud mr-1 text-primary">Why</span> {r.whyLine}
      </p>

      {!compact && (
        <div className="mt-3">
          <Stat icon={Gamepad2} label="Knows" value={games} />
          <Stat icon={Clock} label="Next open" value={n ? `${fmtD(n.d, true)}, ${fmtH(n.h)}` : "Full for 2 weeks"} />
          <Stat icon={Video} label="Sessions" value={p.formats.map((f) => FORMATS[f]).join(" · ")} />
          <Stat icon={Wallet} label="Cost" value={priceLine(p, a)} />
        </div>
      )}
      {r.minus[0] && <p className="mt-2 text-xs text-amber">Heads up: {r.minus[0]}</p>}
    </Link>
  );
}
