"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { PhotoField } from "@/components/ui/PhotoField";
import { photoErrorMessage, useCreateExperience, useUploadImage } from "@/lib/host";
import { toCents } from "@/lib/format";
import { experienceSchema, type ExperienceFormValues } from "@/lib/schemas";
import { ExperienceFields, ExperiencePreview, showServerErrors } from "../ExperienceFields";
import { HostGate } from "../HostGate";

export function NewExperienceForm() {
  return (
    <>
      <Link href="/host" className="text-muted underline-offset-4 hover:text-ink hover:underline">
        Your dashboard
      </Link>
      <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Create an experience</h1>
      <HostGate next="/host/new" loading={<div aria-hidden className="mt-10 h-96 animate-pulse rounded-3xl bg-sand" />}>
        <Form />
      </HostGate>
    </>
  );
}

function Form() {
  const router = useRouter();
  const create = useCreateExperience();
  const upload = useUploadImage();
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);

  // A preview URL keeps the whole file in memory until we give it back.
  useEffect(() => {
    if (photo) return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors },
  } = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceSchema),
    mode: "onTouched",
    // Smart defaults: the most common choices are already filled in.
    defaultValues: { title: "", description: "", city: "", price: "", currency: "EUR", durationMinutes: 120 },
  });

  const onSubmit = async ({ price, ...rest }: ExperienceFormValues) => {
    let id: string;
    try {
      ({ id } = await create.mutateAsync({ ...rest, priceCents: toCents(price) }));
    } catch (err) {
      if (!showServerErrors(err, setError)) {
        setError("root", { message: "Could not create the experience. Check your connection and try again." });
      }
      return;
    }

    // The experience exists now. If only the photo fails we still move on, because pressing
    // "Create" again would make a second one. The next page has the same photo field.
    let photoError: string | null = null;
    if (photo) {
      try {
        await upload.mutateAsync({ id, file: photo.file });
      } catch (err) {
        photoError = photoErrorMessage(err as Error);
      }
    }

    if (photoError) toast.error(`Your experience is listed, but without your photo. ${photoError}.`);
    else toast.success("Your experience is listed. Now add a date, so people can book.");
    reset(); // Next keeps this page in memory, so empty it for the next experience
    setPhoto(null);
    router.push(`/host/experiences/${id}`);
  };

  return (
    <div className="mt-10 grid items-start gap-12 lg:grid-cols-[1fr_22rem] lg:gap-20">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex max-w-2xl flex-col gap-6">
        <PhotoField
          photo={photo?.url}
          pending={upload.isPending}
          onPick={(file) => setPhoto({ file, url: URL.createObjectURL(file) })}
          onRemove={() => setPhoto(null)}
        />
        <ExperienceFields register={register} errors={errors} control={control} />
        <FormError message={errors.root?.message} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" status={create.isPending || upload.isPending ? "loading" : "idle"} loadingText={upload.isPending ? "Uploading photo" : "Creating"}>
            Create experience
          </Button>
          <ButtonLink href="/host" variant="ghost" size="lg">
            Cancel
          </ButtonLink>
        </div>
      </form>
      <aside aria-label="Preview">
        <ExperiencePreview control={control} id="new" photo={photo?.url} />
      </aside>
    </div>
  );
}
