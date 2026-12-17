import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { Experience, HostExperience, NewExperience } from "./types";

export function useMyExperiences(enabled: boolean) {
  return useQuery({
    queryKey: ["host", "experiences"],
    queryFn: async () =>
      (await api<{ experiences: HostExperience[] }>("/experiences/mine")).experiences,
    enabled,
  });
}

export function useCreateExperience() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: NewExperience) =>
      (await api<{ experience: Experience }>("/experiences", { method: "POST", body })).experience,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["host", "experiences"] });
      qc.invalidateQueries({ queryKey: ["experiences"] });
    },
  });
}