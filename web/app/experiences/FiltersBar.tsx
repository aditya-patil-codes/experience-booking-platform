"use client";

import { useCities, type ExperienceFilters } from "@/lib/experiences";

type Props = {
  filters: ExperienceFilters;
  onChange: (key: string, value: string) => void;
};

export function FiltersBar({ filters, onChange }: Props) {
  const cities = useCities();

  return (
    <div className="mb-6 flex flex-wrap gap-3">
      <form
        key={filters.q ?? ""}
        onSubmit={(e) => {
          e.preventDefault();
          const q = new FormData(e.currentTarget).get("q");
          onChange("q", typeof q === "string" ? q.trim() : "");
        }}
        className="flex gap-2"
      >
        <input
          name="q"
          defaultValue={filters.q ?? ""}
          placeholder="Search experiences"
          className="rounded border p-2"
        />
        <button type="submit" className="rounded bg-black px-3 text-white">
          Search
        </button>
      </form>

      <select
        value={filters.city ?? ""}
        onChange={(e) => onChange("city", e.target.value)}
        className="rounded border p-2"
      >
        <option value="">All cities</option>
        {cities.data?.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <input
        type="date"
        aria-label="Date"
        value={filters.date ?? ""}
        onChange={(e) => onChange("date", e.target.value)}
        className="rounded border p-2"
      />

      <select
        value={filters.sort ?? ""}
        onChange={(e) => onChange("sort", e.target.value)}
        className="rounded border p-2"
      >
        <option value="">Newest</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
      </select>
    </div>
  );
}