"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { useUpdateExperience } from "@/lib/host";
import { centsToAmount, toCents } from "@/lib/format";
import { experienceSchema, type ExperienceFormValues } from "@/lib/schemas";
import { imageUrl } from "@/lib/image";
import type { HostExperience, NewExperience } from "@/lib/types";
import { ExperienceFields, ExperiencePreview, showServerErrors } from "../../ExperienceFields";
import { ExperiencePhoto } from "./ExperiencePhoto";

export function EditExperienceForm({ experience }: { experience: HostExperience }) {
  const update = useUpdateExperience(experience.id);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors, dirtyFields, isDirty },
  } = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceSchema),
    mode: "onTouched",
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
      onSuccess: () => {
        reset(values); // the saved values become the new "clean" starting point
        toast.success("Changes saved");
      },
      onError: (err) => {
        if (!showServerErrors(err, setError)) {
          setError("root", { message: "Could not save your changes. Check your connection and try again." });
        }
      },
    });
  };

  return (
    <div className="mt-6 grid items-start gap-12 lg:grid-cols-[1fr_22rem] lg:gap-20">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex max-w-2xl flex-col gap-6">
        <ExperiencePhoto experience={experience} />
        <ExperienceFields register={register} errors={errors} control={control} />
        <FormError message={errors.root?.message} />
        <div className="flex flex-wrap items-start gap-3">
          <Button
            type="submit"
            size="lg"
            disabled={!isDirty}
            disabledReason="Change something first, then you can save."
            status={update.isPending ? "loading" : "idle"}
            loadingText="Saving"
          >
            Save changes
          </Button>
          {isDirty && !update.isPending && (
            <Button type="button" variant="ghost" size="lg" onClick={() => reset()}>
              Undo changes
            </Button>
          )}
        </div>
      </form>
      <aside aria-label="Preview">
        <ExperiencePreview control={control} id={experience.id} photo={experience.imageKey ? imageUrl(experience.imageKey) : undefined} />
      </aside>
    </div>
  );
}
