"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAddSlot } from "@/lib/host";
import { ApiError } from "@/lib/api";
import { slotFormSchema, type SlotFormValues } from "@/lib/schemas";

export function AddSlotForm({ experienceId }: { experienceId: string }) {
  const addSlot = useAddSlot(experienceId);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<SlotFormValues>({
    resolver: zodResolver(slotFormSchema),
    defaultValues: { capacity: 10 },
  });

  const onSubmit = (values: SlotFormValues) => {
    addSlot.mutate(
      // "2026-12-20T10:00" is read as the host's local time, then sent as UTC.
      { startsAt: new Date(values.startsAt).toISOString(), capacity: values.capacity },
      {
        // Clear the date but keep the capacity: hosts often add several dates of the same size.
        onSuccess: () => reset({ startsAt: "", capacity: values.capacity }),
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
          setError("root", { message: "Could not add the date, try again." });
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-wrap items-start gap-3">
      <div>
        <input
          {...register("startsAt")}
          type="datetime-local"
          className="rounded border p-2"
        />
        {errors.startsAt && <p className="text-sm text-red-600">{errors.startsAt.message}</p>}
      </div>

      <div>
        <input
          {...register("capacity", { valueAsNumber: true })}
          type="number"
          placeholder="Seats"
          className="w-24 rounded border p-2"
        />
        {errors.capacity && <p className="text-sm text-red-600">{errors.capacity.message}</p>}
      </div>

      <button
        type="submit"
        disabled={addSlot.isPending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {addSlot.isPending ? "Adding..." : "Add date"}
      </button>

      {errors.root && <p className="w-full text-sm text-red-600">{errors.root.message}</p>}
    </form>
  );
}