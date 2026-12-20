"use client";

import { useId } from "react";
import { useWatch, type Control, type FieldErrors, type UseFormRegister, type UseFormSetError } from "react-hook-form";
import type { PhotoSource } from "@/components/Photo";
import { PhotoCard } from "@/components/PhotoCard";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { ApiError } from "@/lib/api";
import { useCities } from "@/lib/experiences";
import { formatDuration, toCents } from "@/lib/format";
import { photoFor } from "@/lib/photos";
import { allTimeZones } from "@/lib/timeZone";
import { CURRENCIES, EXPERIENCE_SERVER_FIELDS, type ExperienceFormValues } from "@/lib/schemas";

type FieldsProps = {
  register: UseFormRegister<ExperienceFormValues>;
  errors: FieldErrors<ExperienceFormValues>;
  control: Control<ExperienceFormValues>;
};

const validMinutes = (m: unknown): m is number => typeof m === "number" && m >= 15 && m <= 1440;

// The same fields for creating and editing.
export function ExperienceFields({ register, errors, control }: FieldsProps) {
  const citiesId = useId();
  const cities = useCities();
  const description = useWatch({ control, name: "description" }) ?? "";
  const minutes = useWatch({ control, name: "durationMinutes" });
  const timeZone = useWatch({ control, name: "timeZone" });

  return (
    <>
      <TextField
        label="Title"
        placeholder="Old Town Food Walk"
        hint="Say what people will do, so they find it in the search."
        error={errors.title?.message}
        {...register("title")}
      />
      <TextAreaField
        label="Description"
        hint={`What makes it special, and what people should bring. ${description.length} of 5000 characters.`}
        error={errors.description?.message}
        {...register("description")}
      />
      {/* City autocomplete: suggests cities we already have, so "berlin" and "Berlin" do not split up. */}
      <TextField
        label="City"
        list={citiesId}
        autoComplete="off"
        error={errors.city?.message}
        {...register("city")}
      />
      <datalist id={citiesId}>
        {cities.data?.map((c) => <option key={c} value={c} />)}
      </datalist>
      <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
        <TextField
          label="Price per seat"
          inputMode="decimal"
          placeholder="45.50"
          error={errors.price?.message}
          {...register("price")}
        />
        <SelectField label="Currency" error={errors.currency?.message} {...register("currency")}>
          {CURRENCIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </SelectField>
      </div>
      <TextField
        label="Duration in minutes"
        type="number"
        min={15}
        max={1440}
        step={15}
        hint={validMinutes(minutes) ? `Shown as ${formatDuration(minutes)}` : "Between 15 minutes and 24 hours"}
        error={errors.durationMinutes?.message}
        {...register("durationMinutes", { valueAsNumber: true })}
      />
      <SelectField
        label="Time zone"
        hint="Where it takes place. All your dates are shown in this zone."
        error={errors.timeZone?.message}
        {...register("timeZone")}
      >
        {allTimeZones(timeZone).map((zone) => (
          <option key={zone} value={zone}>
            {zone.replaceAll("_", " ")}
          </option>
        ))}
      </SelectField>
      <TextAreaField
        label="What you will do (optional)"
        placeholder={"Meet at the market\nTaste five small dishes\nFinish with coffee"}
        hint="One step per line, in order"
        error={errors.plan?.message}
        {...register("plan")}
      />
      <TextAreaField
        label="What is included (optional)"
        placeholder={"All food\nOne drink"}
        hint="One thing per line"
        className="min-h-28"
        error={errors.included?.message}
        {...register("included")}
      />
      <TextField
        label="Meeting point (optional)"
        placeholder="Main entrance of the station"
        error={errors.meetingPoint?.message}
        {...register("meetingPoint")}
      />
    </>
  );
}

// Live preview: exactly the card customers see, while the host is typing.
// `photo` is the host's own photo. Without one, the title chooses a stock photo.
type PreviewProps = { control: Control<ExperienceFormValues>; id: string; photo?: PhotoSource };

export function ExperiencePreview({ control, id, photo }: PreviewProps) {
  const { title, city, price, currency, durationMinutes } = useWatch({ control });
  const name = title?.trim() || "Your title";

  return (
    <div className="rounded-3xl bg-sand p-5 lg:sticky lg:top-20">
      <p className="mb-4 text-sm text-muted">This is what customers see</p>
      <PhotoCard
        title={name}
        city={city?.trim() || "Your city"}
        priceCents={price && /^\d+(\.\d{1,2})?$/.test(price.trim()) ? toCents(price) : 0}
        currency={currency ?? "EUR"}
        durationMinutes={validMinutes(durationMinutes) ? durationMinutes : 120}
        photo={photo ?? photoFor({ id, title: name, imageKey: null })}
        shape="wide"
      />
    </div>
  );
}

// Puts the server's field errors under the right inputs. False when there were none to show.
export function showServerErrors(error: unknown, setError: UseFormSetError<ExperienceFormValues>) {
  if (!(error instanceof ApiError) || error.status !== 400 || !error.details) return false;
  let shown = false;
  for (const d of error.details) {
    const field = EXPERIENCE_SERVER_FIELDS[d.path.split(".")[0]!];
    if (field) {
      setError(field, { message: d.message });
      shown = true;
    }
  }
  return shown;
}
