/* Sign-up + questionnaire progress. Based on Watermelon step-indicator (segmented bar),
   made static: labels always visible, no hover tooltip or spring motion. */
import { cn } from "@/lib/utils";

export const FLOW_STEPS = ["Account", "Ready check", "About you", "Your game"] as const;

export function Stepper({ current }: { current: number }) {
  return (
    <div className="mb-6" aria-label={`Step ${current + 1} of ${FLOW_STEPS.length}: ${FLOW_STEPS[current]}`}>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="hud text-primary">
          Step {current + 1} / {FLOW_STEPS.length}
        </span>
        <span className="hud">Then: your matches</span>
      </div>
      <ol className="grid grid-cols-4 gap-1.5">
        {FLOW_STEPS.map((s, i) => (
          <li key={s} className="min-w-0">
            <div
              className={cn(
                "h-1.5 w-full",
                i < current ? "bg-primary/60" : i === current ? "bg-primary" : "bg-border",
              )}
            />
            <span
              className={cn(
                "mt-1.5 block truncate font-display text-[11px] font-semibold uppercase tracking-wider",
                i === current ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {s}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
