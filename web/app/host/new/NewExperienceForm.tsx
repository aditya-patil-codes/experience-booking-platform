"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { useCreateExperience } from "@/lib/host";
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

  const onSubmit = ({ price, ...rest }: ExperienceFormValues) => {
    create.mutate(
      { ...rest, priceCents: toCents(price) },
      {
        onSuccess: (experience) => {
          reset(); // Next keeps this page in memory, so empty it for the next experience
          toast.success("Your experience is listed. Now add a date, so people can book.");
          router.push(`/host/experiences/${experience.id}`);
        },
        onError: (err) => {
          if (!showServerErrors(err, setError)) {
            setError("root", { message: "Could not create the experience. Check your connection and try again." });
          }
        },
      },
    );
  };

  return (
    <div className="mt-10 grid items-start gap-12 lg:grid-cols-[1fr_22rem] lg:gap-20">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex max-w-2xl flex-col gap-6">
        <ExperienceFields register={register} errors={errors} control={control} />
        <FormError message={errors.root?.message} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" status={create.isPending ? "loading" : "idle"} loadingText="Creating">
            Create experience
          </Button>
          <ButtonLink href="/host" variant="ghost" size="lg">
            Cancel
          </ButtonLink>
        </div>
      </form>
      <aside aria-label="Preview">
        <ExperiencePreview control={control} id="new" />
      </aside>
    </div>
  );
}
