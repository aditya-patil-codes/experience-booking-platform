import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "./api";
import type { ExperienceListItem, Paginated } from "./types";

export type ExperienceFilter = {
  q?: string;
  city?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
};

function toQueryString(filters: ExperienceFilter) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  return params.toString();
}

export function useExperience(filters: ExperienceFilter) {
  return useQuery({
    queryKey: ["experience", filters],
    queryFn: () =>
      api<Paginated<ExperienceListItem>>(
        `/experience?${toQueryString(filters)}`,
      ),
    placeholderData: keepPreviousData,
  });
}

export function useCities() {
  return useQuery({
    queryKey: ["cities"],
    queryFn: async () =>
      (await api<{ cities: string[] }>("/experiences/cities")).cities,
    staleTime: 5 * 60_000,
  });
}
