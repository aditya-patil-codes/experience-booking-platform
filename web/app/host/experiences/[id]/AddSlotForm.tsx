"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/FormError";
import { useAddSlot } from "@/lib/host";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { zonedToIso, zoneName } from "@/lib/timeZone";
import { slotFormSchema, type SlotFormValues } from "@/lib/schemas";

export function AddSlotForm({ experienceId, timeZone }: { experienceId: string; timeZone: string }) {
  const addSlot = useAddSlot(experienceId);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<SlotFormValues>({
    resolver: zodResolver(slotFormSchema),
    defaultValues: { startsAt: "", capacity: 10 },
  });

  const onSubmit = (values: SlotFormValues) => {
    // "2026-12-20T10:00" means 10:00 where the experience takes place, wherever the host is now.
    const startsAt = zonedToIso(values.startsAt, timeZone);
    if (startsAt <= new Date().toISOString()) {
      setError("startsAt", { message: "Choose a time in the future" });
      return;
    }
    addSlot.mutate(
      { startsAt, capacity: values.capacity },
      {
        onSuccess: () => {
          toast.success(`${formatDate(startsAt, timeZone)} is open for booking`);
          // Clear the date but keep the seats: hosts often add several dates of the same size.
          reset({ startsAt: "", capacity: values.capacity });
        },
        onError: (err) => {
          if (err instanceof ApiError && err.status === 400 && err.details) {
            let shown = false;
            for (const d of err.details) {
              if (d.path === "startsAt" || d.path === "capacity") {
                setError(d.path, { message: d.message });
                shown = true;
              }
            }
            if (shown) return;
          }
          setError("root", { message: "Could not add the date. Check your connection and try again." });
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5 rounded-3xl bg-sand p-6">
      <h3 className="text-xl font-bold">Add a date</h3>
      <TextField
        label="Date and start time"
        type="datetime-local"
        hint={`Local time in ${zoneName(timeZone)}`}
        error={errors.startsAt?.message}
        {...register("startsAt")}
      />
      <TextField
        label="Seats"
        type="number"
        min={1}
        max={200}
        error={errors.capacity?.message}
        {...register("capacity", { valueAsNumber: true })}
      />
      <FormError message={errors.root?.message} />
      <Button type="submit" status={addSlot.isPending ? "loading" : "idle"} loadingText="Adding" className="w-full">
        Add date
      </Button>
    </form>
  );
}
