import { useSearchParams } from "next/navigation";
import type { ExperienceFilters } from "@/lib/experiences";

export const SORTS = [
  { value: "", label: "Newest" },
  { value: "price_asc", label: "Lowest price" },
  { value: "price_desc", label: "Highest price" },
] as const;

type Changes = Partial<Record<"q" | "city" | "date" | "sort" | "page", string>>;

// Anyone can type anything in the address bar, so odd values are ignored instead of sent to the API.
function validDay(value: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  return Number.isNaN(new Date(`${value}T00:00:00`).getTime()) ? undefined : value;
}

// The URL is the only place filters live, so a link, a refresh and the back button all work.
export function useFilters() {
  const params = useSearchParams();
  const sort = params.get("sort");
  const page = params.get("page");

  const filters: ExperienceFilters = {
    q: params.get("q")?.trim().slice(0, 100) || undefined,
    city: params.get("city")?.slice(0, 80) || undefined,
    date: validDay(params.get("date")),
    sort: SORTS.some((s) => s.value === sort) ? sort || undefined : undefined,
    page: page && /^[1-9]\d{0,4}$/.test(page) ? page : undefined,
  };

  // An empty value removes the filter. `replace` changes the URL without a new step in the
  // browser history, for typing: nobody wants to press Back once per letter.
  const change = (changes: Changes, { replace = false } = {}) => {
    const next = new URLSearchParams(window.location.search);
    if (!("page" in changes)) next.delete("page"); // new filters start at page 1
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const qs = next.toString();
    const url = qs ? `/experiences?${qs}` : "/experiences";
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  };

  return { filters, change };
}

export type ChangeFilters = ReturnType<typeof useFilters>["change"];
