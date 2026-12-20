import { cn } from "@/lib/cn";

// How full a date is. The text says the same as the bar, so the bar is only decoration.
export function SeatsBar({ taken, capacity, className }: { taken: number; capacity: number; className?: string }) {
  const full = taken >= capacity;
  return (
    <div className={className}>
      <p className={cn("text-sm tabular-nums", full ? "font-medium text-success" : "text-muted")}>
        {full ? `Full, all ${capacity} seats taken` : `${taken} of ${capacity} seats taken`}
      </p>
      <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
        <div
          className={cn("h-full origin-left rounded-full transition-transform duration-700 ease-out-soft", full ? "bg-success" : "bg-ink")}
          style={{ transform: `scaleX(${capacity ? Math.min(1, taken / capacity) : 0})` }}
        />
      </div>
    </div>
  );
}
