import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { api } from "./api";
import type { Experience, HostExperience, NewExperience } from "./types";

export function useMyExperiences(enabled: boolean) {
  return useQuery({
    queryKey: ["host", "experiences"],
    queryFn: async () =>
      (await api<{ experiences: HostExperience[] }>("/experiences/mine"))
        .experiences,
    enabled,
  });
}

export function useCreateExperience() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: NewExperience) =>
      (
        await api<{ experience: Experience }>("/experiences", {
          method: "POST",
          body,
        })
      ).experience,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["host", "experiences"] });
      qc.invalidateQueries({ queryKey: ["experiences"] });
    },
  });
}

// After a host changes dates, every view that shows them is out of date.
function refreshExperience(qc: QueryClient, id: string) {
  qc.invalidateQueries({ queryKey: ["host", "experiences"] }); // dashboard and manage page
  qc.invalidateQueries({ queryKey: ["experience", id] }); // public detail page
  qc.invalidateQueries({ queryKey: ["experiences"] }); // search cards ("next date")
  qc.invalidateQueries({ queryKey: ["cities"] }); // cities with upcoming dates
}

export function useAddSlot(experienceId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { startsAt: string; capacity: number }) =>
      api(`/experiences/${experienceId}/slots`, { method: "POST", body }),
    onSuccess: () => refreshExperience(qc, experienceId),
  });
}

export function useDeleteSlot(experienceId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (slotId: string) =>
      api(`/experiences/${experienceId}/slots/${slotId}`, { method: "DELETE" }),
    onSuccess: () => refreshExperience(qc, experienceId),
  });
}


export function useUpdateExperience(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (changes: Partial<NewExperience>) =>
      api(`/experiences/${id}`, { method: "PATCH", body: changes }),
    onSuccess: () => refreshExperience(qc, id),
  });
}

export function useDeleteExperience(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api(`/experiences/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.removeQueries({ queryKey: ["experience", id] });
      qc.invalidateQueries({ queryKey: ["host", "experiences"] });
      qc.invalidateQueries({ queryKey: ["experiences"] });
      qc.invalidateQueries({ queryKey: ["cities"] });
    },
  });
}