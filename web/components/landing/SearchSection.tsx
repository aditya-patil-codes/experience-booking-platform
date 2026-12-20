"use client";

import { useRouter } from "next/navigation";
import { useCities } from "@/lib/experiences";
import { useHydrated } from "@/lib/useHydrated";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";

// Today as YYYY-MM-DD in the visitor's own time zone. toISOString would give the UTC day.
function today() {
  const d = new Date();
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export function SearchSection() {
  const router = useRouter();
  const cities = useCities();
  const hydrated = useHydrated(); // the server does not know the visitor's date

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(e.currentTarget)) {
      if (value) params.set(key, String(value));
    }
    const qs = params.toString();
    router.push(qs ? `/experiences?${qs}` : "/experiences");
  };

  return (
    <section aria-labelledby="search-heading" className="mx-auto w-full max-w-6xl px-5 pt-14 lg:pt-20">
      <form
        onSubmit={submit}
        className="grid items-end gap-5 rounded-3xl bg-sand p-6 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_auto] lg:gap-6 lg:p-8"
      >
        <h2 id="search-heading" className="text-2xl font-bold sm:col-span-2 lg:col-span-1 lg:self-center">
          Already know where you will be?
        </h2>
        <SelectField label="City" name="city" defaultValue="">
          <option value="">Any city</option>
          {cities.data?.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </SelectField>
        <TextField label="Date" name="date" type="date" min={hydrated ? today() : undefined} />
        <Button type="submit" variant="secondary" className="h-12 sm:col-span-2 lg:col-span-1">
          Search dates
        </Button>
      </form>
    </section>
  );
}
