"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useExperiences, type ExperienceFilters } from "@/lib/experiences";
import { ExperienceCard } from "@/components/ExperienceCard";
import { FiltersBar } from "./FiltersBar";
import { Pagination } from "./Pagination";

export function ExperiencesBrowser() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathName = usePathname();

  // read: url -> filters
  const filters: ExperienceFilters = {
    q: searchParams.get("q") ?? undefined,
    city: searchParams.get("city") ?? undefined,
    sort: searchParams.get("sort") ?? undefined,
    page: searchParams.get("page") ?? undefined,
    date: searchParams.get("date") ?? undefined,
  };

  // write: filter change -> url

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    if (key != "page") params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathName}?${qs}` : pathName, { scroll: false });
  }

  const { data, isPending, isError } = useExperiences(filters);

  return (
    <>
      <FiltersBar filters={filters} onChange={setParam} />
      {isPending ? (
        <p>Loading experiences...</p>
      ) : isError ? (
        <p className="text-red-600">
          Could not load experiences. Try again later.
        </p>
      ) : data.items.length === 0 ? (
        <p>No experiences match your filters.</p>
      ) : (
        <>
          <p className="mb-4 text-sm text-gray-600">{data.total} experiences</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((e) => (
              <ExperienceCard key={e.id} experience={e} />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={(p) => {
              setParam("page", p === 1 ? "" : String(p));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </>
  );
}