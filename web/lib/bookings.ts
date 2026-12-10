import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "./api";
import type { Booking } from "./types";

export function useCreateBooking(experienceId: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: { slotId: string; seats: number }) =>
      (await api<{ booking: Booking }>("/bookings", { method: "POST", body: input })).booking,

    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        qc.setQueryData(["me"], null);
      }
    },

    onSettled: () => qc.invalidateQueries({ queryKey: ["experience", experienceId] }),
  });
}