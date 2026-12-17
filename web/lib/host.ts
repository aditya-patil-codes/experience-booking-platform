import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import type { HostExperience } from "./types";

export function useMyExperiences(enabled: boolean) {
  return useQuery({
    queryKey: ["host", "experiences"],
    queryFn: async () =>
      (await api<{ experiences: HostExperience[] }>("/experiences/mine")).experiences,
    enabled,
  });
}