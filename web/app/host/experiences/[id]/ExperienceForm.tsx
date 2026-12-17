"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUpdateExperience } from "@/lib/host";
import { ApiError } from "@/lib/api";
import { centsToAmount, toCents } from "@/lib/format";
import {
  CURRENCIES,
  EXPERIENCE_SERVER_FIELDS,
  experienceSchema,
  type ExperienceFormValues,
} from "@/lib/schemas";
import type { HostExperience, NewExperience } from "@/lib/types";

export function EditExperienceForm({ experience }: { experience: HostExperience }) {
  const update = useUpdateExperience(experience.id);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, dirtyFields, isDirty },
  } = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceSchema),
    defaultValues: {
      title: experience.title,
      description: experience.description,
      city: experience.city,
      price: centsToAmount(experience.priceCents),
      // The API only ever stores one of CURRENCIES, so this cast is safe.
      currency: experience.currency as ExperienceFormValues["currency"],
      durationMinutes: experience.durationMinutes,
    },
  });

  const onSubmit = (values: ExperienceFormValues) => {
    // Send only the fields the host changed (avoids overwriting other edits).
    const changes: Partial<NewExperience> = {};
    if (dirtyFields.title) changes.title = values.title;
    if (dirtyFields.description) changes.description = values.description;
    if (dirtyFields.city) changes.city = values.city;
    if (dirtyFields.price) changes.priceCents = toCents(values.price);
    if (dirtyFields.currency) changes.currency = values.currency;
    if (dirtyFields.durationMinutes) changes.durationMinutes = values.durationMinutes;

    update.mutate(changes, {
      // The saved values become the new "clean" starting point.
      onSuccess: () => reset(values),
      onError: (err) => {
        if (err instanceof ApiError && err.status === 400 && err.details) {
          let shown = false;
          for (const d of err.details) {
            const field = EXPERIENCE_SERVER_FIELDS[d.path];
            if (field) {
              setError(field, { message: d.message });
              shown = true;
            }
          }
          if (shown) return;
        }
        setError("root", { message: "Could not save your changes, try again." });
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
      <div>
        <label className="text-sm text-gray-600">Title</label>
        <input {...register("title")} className="w-full rounded border p-2" />
        {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
      </div>

      <div>
        <label className="text-sm text-gray-600">Description</label>
        <textarea {...register("description")} rows={5} className="w-full rounded border p-2" />
        {errors.description && (
          <p className="text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div>
        <label className="text-sm text-gray-600">City</label>
        <input {...register("city")} className="w-full rounded border p-2" />
        {errors.city && <p className="text-sm text-red-600">{errors.city.message}</p>}
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <label className="text-sm text-gray-600">Price</label>
          <input
            {...register("price")}
            inputMode="decimal"
            className="w-full rounded border p-2"
          />
          {errors.price && <p className="text-sm text-red-600">{errors.price.message}</p>}
        </div>
        <div>
          <label className="text-sm text-gray-600">Currency</label>
          <select {...register("currency")} className="block rounded border p-2">
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-sm text-gray-600">Duration (minutes)</label>
        <input
          {...register("durationMinutes", { valueAsNumber: true })}
          type="number"
          className="w-full rounded border p-2"
        />
        {errors.durationMinutes && (
          <p className="text-sm text-red-600">{errors.durationMinutes.message}</p>
        )}
      </div>

      {errors.root && <p className="text-sm text-red-600">{errors.root.message}</p>}
      {update.isSuccess && !isDirty && <p className="text-sm text-green-700">Saved.</p>}

      <button
        type="submit"
        disabled={!isDirty || update.isPending}
        className="self-start rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {update.isPending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}