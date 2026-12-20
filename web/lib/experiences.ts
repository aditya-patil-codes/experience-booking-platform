import { keepPreviousData, queryOptions, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { ExperienceListItem, Paginated } from "./types";
import { ApiError } from "./api";
import type { ExperienceDetail } from "./types";
import { useApiQuery } from "./useApiQuery";

export type ExperienceFilters = {
  q?: string;
  city?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
  limit?: string;
  date?: string; // one day as YYYY-MM-DD, in the visitor's own time zone
};

// Turns "2026-12-24" into the start and end of that day. Null when the text is not a date.
function dayRange(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const start = new Date(`${date}T00:00:00`);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(`${date}T23:59:59`);
  const now = new Date();
  return { from: start < now ? now : start, to: end }; // today starts now, not at midnight
}

function toQueryString(filters: ExperienceFilters) {
  const params = new URLSearchParams();
  const { date, ...rest } = filters;
  for (const [key, value] of Object.entries(rest)) {
    if (value) params.set(key, value);
  }
  const range = date ? dayRange(date) : null;
  if (range) {
    params.set("from", range.from.toISOString());
    params.set("to", range.to.toISOString());
  }
  return params.toString();
}

export function useExperiences(filters: ExperienceFilters) {
  return useApiQuery({
    queryKey: ["experiences", filters],
    queryFn: () =>
      api<Paginated<ExperienceListItem>>(
        `/experiences?${toQueryString(filters)}`,
      ),
    placeholderData: keepPreviousData,
  });
}

type CityCount = { city: string; count: number };

const citiesQuery = {
  queryKey: ["cities"],
  queryFn: () => api<{ cities: string[]; counts: CityCount[] }>("/experiences/cities"),
  staleTime: 5 * 60_000,
};

// Both hooks share one request. `select` picks the part each of them needs.
export function useCities() {
  return useApiQuery({ ...citiesQuery, select: (d) => d.cities });
}

export function useCityCounts() {
  return useApiQuery({ ...citiesQuery, select: (d) => d.counts });
}

// Shared by the detail page and "Recently viewed", so both use the same cache entry.
export const experienceQuery = (id: string) =>
  queryOptions({
    queryKey: ["experience", id],
    queryFn: async () =>
      (await api<{ experience: ExperienceDetail }>(`/experiences/${id}`)).experience,
    retry: (failureCount, error) =>
      !(error instanceof ApiError && error.status < 500) && failureCount < 3,
  });

export function useExperience(id: string) {
  return useApiQuery(experienceQuery(id));
}

// Coming from a list, the browser already knows the title and the photo. Showing them at once
// makes the page feel instant while the rest loads.
export function useListPreview(id: string) {
  const qc = useQueryClient();
  for (const [, page] of qc.getQueriesData<Paginated<ExperienceListItem>>({ queryKey: ["experiences"] })) {
    const found = page?.items.find((e) => e.id === id);
    if (found) return found;
  }
  return qc.getQueryData<ExperienceListItem[]>(["bookmarks"])?.find((e) => e.id === id);
}
