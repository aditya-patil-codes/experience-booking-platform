import { useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { api, ApiError } from "./api";
import { shrinkImage } from "./image";
import type { Experience, HostExperience, NewExperience } from "./types";
import { useApiQuery } from "./useApiQuery";

export function useMyExperiences(enabled: boolean) {
  return useApiQuery({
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
  qc.invalidateQueries({ queryKey: ["experience", id] }); // public detail page
  qc.invalidateQueries({ queryKey: ["experiences"] }); // search cards ("next date")
  qc.invalidateQueries({ queryKey: ["cities"] }); // cities with upcoming dates
  return qc.invalidateQueries({ queryKey: ["host", "experiences"] }); // dashboard and manage page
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

// The id comes with the call, because on the "new" page it does not exist until the last moment.
export function useUploadImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, file }: { id: string; file: File }) =>
      api<{ imageKey: string }>(`/experiences/${id}/image`, { method: "PUT", file: await shrinkImage(file) }),
    // Returning the promise keeps "Uploading" on until the new photo is really on the page.
    onSuccess: (_data, { id }) => refreshExperience(qc, id),
  });
}

export function useRemoveImage(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api(`/experiences/${id}/image`, { method: "DELETE" }),
    onSuccess: () => refreshExperience(qc, id),
  });
}

export function useAddPhoto(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => api(`/experiences/${id}/photos`, { method: "POST", file: await shrinkImage(file) }),
    onSuccess: () => refreshExperience(qc, id),
  });
}

export function useRemovePhoto(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (key: string) => api(`/experiences/${id}/photos/${key}`, { method: "DELETE" }),
    onSuccess: () => refreshExperience(qc, id),
  });
}

export function photoErrorMessage(error: Error) {
  switch (error instanceof ApiError ? error.code : null) {
    case "INVALID_IMAGE":
      return "We could not open this photo. Use a JPG, PNG or WebP file";
    case "TOO_LARGE":
      return "This photo is too large. Use one of 8 MB or less";
    case "TOO_MANY_PHOTOS":
      return "You already have 4 extra photos. Remove one first";
    default:
      return "Could not upload the photo. Check your connection and try again";
  }
}
