import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/** GetGud mark: a notched square "ready" tile with a check stroke. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden="true">
      <path d="M0 0h24l8 8v24H8l-8-8z" fill="var(--primary)" />
      <path d="M9 16.5l4.5 4.5L23 11.5" fill="none" stroke="var(--primary-foreground)" strokeWidth="3.2" strokeLinecap="square" />
    </svg>
  );
}

export function Logo({ to = "/", className }: { to?: string; className?: string }) {
  return (
    <Link to={to} className={cn("inline-flex items-center gap-2 no-underline", className)} aria-label="GetGud home">
      <Mark />
      <span className="font-display text-[22px] font-bold tracking-tight text-foreground">
        Get<span className="text-primary">Gud</span>
      </span>
    </Link>
  );
}
