import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { getPageItems } from "@/lib/pagination";

type Props = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-2 sm:gap-4">
      <Button variant="secondary" onClick={() => onChange(page - 1)} disabled={page <= 1}>
        <ChevronLeft className="size-4" aria-hidden />
        Previous
      </Button>

      <span className="px-2 tabular-nums sm:hidden">
        {page} of {totalPages}
      </span>
      <div className="hidden items-center gap-1 sm:flex">
        {getPageItems(page, totalPages).map((item, i) =>
          item === "..." ? (
            <span key={`gap-${i}`} aria-hidden className="w-9 text-center text-muted">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              aria-label={`Page ${item}`}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                "size-11 rounded-full font-medium tabular-nums transition-colors",
                item === page ? "bg-ink text-paper" : "hover:bg-sand",
              )}
            >
              {item}
            </button>
          ),
        )}
      </div>

      <Button variant="secondary" onClick={() => onChange(page + 1)} disabled={page >= totalPages}>
        Next
        <ChevronRight className="size-4" aria-hidden />
      </Button>
    </nav>
  );
}
