/* Questionnaire building blocks on top of Watermelon primitives (Label, Button). Static, no motion. */
import type { ReactNode } from "react";
import { Check, Info } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { WHY, type Effect } from "@/lib/research";

export const EFFECT_STYLE: Record<Effect, string> = {
  Filter: "border-primary text-primary",
  Score: "border-line-strong text-foreground",
  Context: "border-border text-muted-foreground",
};

/** Inline "Why we ask" note with the research behind a question. Native <details>: no JS, no animation. */
export function WhyWeAsk({ k }: { k: keyof typeof WHY }) {
  const r = WHY[k];
  if (!r) return null;
  return (
    <details className="group">
      <summary className="hud inline-flex min-h-8 cursor-pointer list-none items-center gap-1.5 hover:text-foreground [&::-webkit-details-marker]:hidden">
        <Info className="size-3.5" /> Why we ask
        <span className={cn("ml-1 border px-1.5 py-px text-[10px] tracking-wider", EFFECT_STYLE[r.effect])}>{r.effect}</span>
      </summary>
      <p className="mt-2 border-l-2 border-primary bg-card px-3 py-2.5 text-sm leading-relaxed text-foreground/90">
        {r.why}
        {r.sources.map((s, i) => (
          <span key={s.href}>
            {i === 0 ? " " : " · "}
            <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">{s.label}</a>
          </span>
        ))}
      </p>
    </details>
  );
}

export function Field({
  label, hint, htmlFor, children, optional, why,
}: { label: string; hint?: string; htmlFor?: string; children: ReactNode; optional?: boolean; why?: keyof typeof WHY }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-[15px] font-bold text-foreground">
        {label}
        {optional && <span className="ml-1 font-normal text-muted-foreground">(optional)</span>}
      </Label>
      {hint && <p className="-mt-1 text-sm text-muted-foreground">{hint}</p>}
      {children}
      {why && <WhyWeAsk k={why} />}
    </div>
  );
}

export function Section({ title, kicker, children }: { title: string; kicker?: string; children: ReactNode }) {
  return (
    <section className="space-y-5 border-t pt-6 first:border-t-0 first:pt-0">
      <div>
        {kicker && <p className="hud mb-1">{kicker}</p>}
        <h2 className="text-xl">{title}</h2>
      </div>
      {children}
    </section>
  );
}

/** Toggle chip, multi or single select. Large touch target (44px). */
export function Chip({
  on, onClick, children, className,
}: { on: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 border px-3.5 py-2 text-left text-sm transition-colors",
        on ? "border-primary bg-lime-soft text-foreground" : "border-border bg-card text-muted-foreground hover:border-line-strong hover:text-foreground",
        className,
      )}
    >
      {on && <Check className="size-4 shrink-0 text-primary" />}
      {children}
    </button>
  );
}

export function ChipGroup<T extends string>({
  options, value, onChange, multi = false, cols,
}: {
  options: Partial<Record<T, string>> | [T, string][];
  value: T | T[];
  onChange: (v: any) => void;
  multi?: boolean;
  cols?: number;
}) {
  const entries = Array.isArray(options) ? options : (Object.entries(options) as [T, string][]);
  const has = (k: T) => (Array.isArray(value) ? value.includes(k) : value === k);
  const toggle = (k: T) => {
    if (!multi) return onChange(k);
    const arr = value as T[];
    onChange(arr.includes(k) ? arr.filter((x) => x !== k) : [...arr, k]);
  };
  return (
    <div className={cn("flex flex-wrap gap-2", cols && "grid", cols === 2 && "grid-cols-2", cols === 3 && "grid-cols-3")}>
      {entries.map(([k, l]) => (
        <Chip key={k} on={has(k)} onClick={() => toggle(k)} className={cols ? "w-full" : undefined}>
          {l}
        </Chip>
      ))}
    </div>
  );
}

/** 1–5 scale as a segmented row. */
export function Scale({ value, onChange, low, high }: { value: number; onChange: (n: number) => void; low: string; high: string }) {
  return (
    <div>
      <div className="grid grid-cols-5 gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={value === n}
            onClick={() => onChange(n)}
            className={cn(
              "h-11 border font-display text-lg font-semibold tabnum",
              value === n ? "border-primary bg-primary text-primary-foreground" : n < value ? "border-primary/40 bg-lime-soft text-foreground" : "border-border bg-card text-muted-foreground",
            )}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}

export function PrivacyNote({ children }: { children?: ReactNode }) {
  return (
    <p className="flex items-start gap-2 border border-border bg-card px-3 py-2.5 text-sm text-muted-foreground">
      <svg viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0" aria-hidden="true">
        <path d="M8 1l6 2.5v4c0 3.6-2.6 6.4-6 7.5-3.4-1.1-6-3.9-6-7.5v-4z" fill="none" stroke="var(--primary)" strokeWidth="1.5" />
        <path d="M5.5 8l1.8 1.8L10.8 6.3" fill="none" stroke="var(--primary)" strokeWidth="1.5" />
      </svg>
      <span>{children ?? "Private by default. Only the provider you book sees your answers — never your team, coach, or org."}</span>
    </p>
  );
}
