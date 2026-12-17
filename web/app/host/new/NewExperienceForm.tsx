"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMe } from "@/lib/auth";
import { useCreateExperience } from "@/lib/host";
import { ApiError } from "@/lib/api";
import { toCents } from "@/lib/format";
import {
  CURRENCIES,
  experienceSchema,
  type ExperienceFormValues,
} from "@/lib/schemas";

// The server names the price field "priceCents"; the form calls it "price".
const SERVER_TO_FORM: Record<string, keyof ExperienceFormValues> = {
  title: "title",
  description: "description",
  city: "city",
  priceCents: "price",
  currency: "currency",
  durationMinutes: "durationMinutes",
};

export function NewExperienceForm() {
  const me = useMe();
  const router = useRouter();
  const create = useCreateExperience();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceSchema),
    defaultValues: { currency: "EUR" },
  });

  if (me.isPending) return <p>Loading...</p>;
  if (me.data?.role !== "HOST") {
    return <p className="text-gray-600">Only hosts can create experiences.</p>;
  }

  const onSubmit = ({ price, ...rest }: ExperienceFormValues) => {
    create.mutate(
      { ...rest, priceCents: toCents(price) },
      {
        onSuccess: () => {
          reset();
          router.push("/host");
        },
        onError: (err) => {
          if (err instanceof ApiError && err.status === 400 && err.details) {
            let shown = false;
            for (const d of err.details) {
              const field = SERVER_TO_FORM[d.path];
              if (field) {
                setError(field, { message: d.message });
                shown = true;
              }
            }
            if (shown) return;
          }
          setError("root", {
            message: "Could not create the experience, try again.",
          });
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
      <div>
        <input
          {...register("title")}
          placeholder="Title"
          className="w-full rounded border p-2"
        />
        {errors.title && (
          <p className="text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <textarea
          {...register("description")}
          placeholder="Description"
          rows={5}
          className="w-full rounded border p-2"
        />
        {errors.description && (
          <p className="text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div>
        <input
          {...register("city")}
          placeholder="City"
          className="w-full rounded border p-2"
        />
        {errors.city && (
          <p className="text-sm text-red-600">{errors.city.message}</p>
        )}
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <input
            {...register("price")}
            inputMode="decimal"
            placeholder="Price, e.g. 45.50"
            className="w-full rounded border p-2"
          />
          {errors.price && (
            <p className="text-sm text-red-600">{errors.price.message}</p>
          )}
        </div>
        <select {...register("currency")} className="rounded border p-2">
          {CURRENCIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <input
          {...register("durationMinutes", { valueAsNumber: true })}
          type="number"
          placeholder="Duration in minutes"
          className="w-full rounded border p-2"
        />
        {errors.durationMinutes && (
          <p className="text-sm text-red-600">
            {errors.durationMinutes.message}
          </p>
        )}
      </div>

      {errors.root && (
        <p className="text-sm text-red-600">{errors.root.message}</p>
      )}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={create.isPending}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {create.isPending ? "Creating..." : "Create experience"}
        </button>
        <Link href="/host" className="text-sm underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
