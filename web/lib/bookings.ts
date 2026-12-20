import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "./api";
import { formatPrice } from "./format";
import type { Booking, Checkout, MyBooking } from "./types";
import { useApiQuery } from "./useApiQuery";

// What the booking costs. Once a payment exists its amount is fixed, even if the host
// changes the price afterwards.
export function bookingTotal({ payment, seats, slot: { experience } }: MyBooking) {
  return payment
    ? formatPrice(payment.amountCents, payment.currency)
    : formatPrice(experience.priceCents * seats, experience.currency);
}

export function useCreateBooking(experienceId: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: { slotId: string; seats: number }) =>
      (
        await api<{ booking: Booking }>("/bookings", {
          method: "POST",
          body: input,
        })
      ).booking,

    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        qc.setQueryData(["me"], null);
      }
    },

    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["experience", experienceId] });
      qc.invalidateQueries({ queryKey: ["bookings", "mine"] });
    },
  });
}

export function useMyBookings(enabled: boolean) {
  return useApiQuery({
    queryKey: ["bookings", "mine"],
    queryFn: async () =>
      (await api<{ bookings: MyBooking[] }>("/bookings/mine")).bookings,
    enabled,
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: string) =>
      api<{ booking: Booking }>(`/bookings/${bookingId}/cancel`, {
        method: "POST",
      }),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["bookings", "mine"] });
      qc.invalidateQueries({ queryKey: ["experience"] });
    },
  });
}

export function useStartPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: string) =>
      (
        await api<{ checkout: Checkout }>(`/bookings/${bookingId}/pay`, {
          method: "POST",
        })
      ).checkout,
    // CANNOT_PAY (the hold just expired) or ALREADY_PAID: refresh so the card shows it.
    onError: () => qc.invalidateQueries({ queryKey: ["bookings", "mine"] }),
  });
}
