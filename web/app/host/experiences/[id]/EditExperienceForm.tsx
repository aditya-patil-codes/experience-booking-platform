"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { useUpdateExperience } from "@/lib/host";
import { experienceSchema, type ExperienceFormValues } from "@/lib/schemas";
import { imageUrl } from "@/lib/image";
import type { HostExperience } from "@/lib/types";
import { ExperienceFields, ExperiencePreview, showServerErrors } from "../../ExperienceFields";
import { changedFields, toForm } from "../../experienceForm";
import { ExperiencePhoto } from "./ExperiencePhoto";
import { Gallery } from "./Gallery";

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
    defaultValues: toForm(experience),
  });

  const onSubmit = (values: ExperienceFormValues) => {
    update.mutate(changedFields(values, dirtyFields), {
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
        <Gallery experience={experience} />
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
