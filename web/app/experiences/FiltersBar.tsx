"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { PillGroup } from "@/components/ui/PillGroup";
import { today } from "@/lib/dates";
import { useCities, type ExperienceFilters } from "@/lib/experiences";
import { useHydrated } from "@/lib/useHydrated";
import { SearchField } from "./SearchField";
import { SORTS, type ChangeFilters } from "./useFilters";

type Props = { filters: ExperienceFilters; change: ChangeFilters };

export function FiltersBar({ filters, change, total }: Props & { total?: number }) {
  const [open, setOpen] = useState(false);
  const active = [filters.city, filters.date, filters.sort].filter(Boolean).length;

  return (
    <div className="flex items-end gap-3 sm:gap-4">
      <SearchField q={filters.q ?? ""} change={change} />

      <div className="hidden gap-4 md:grid md:grid-cols-[12rem_12rem]">
        <PlaceAndDate filters={filters} change={change} />
      </div>

      {/* Phones: everything except the search moves into a sheet. */}
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title="Filters"
        trigger={
          <Button variant="secondary" className="h-12 md:hidden">
            <SlidersHorizontal className="size-4" aria-hidden />
            {active ? `Filters (${active})` : "Filters"}
          </Button>
        }
        footer={
          <div className="flex items-center justify-between gap-4">
            <Button
              variant="ghost"
              disabled={active === 0}
              onClick={() => change({ city: "", date: "", sort: "" })}
            >
              Clear
            </Button>
            <Button size="lg" onClick={() => setOpen(false)}>
              {total === undefined ? "Show results" : total === 1 ? "Show 1 experience" : `Show ${total} experiences`}
            </Button>
          </div>
        }
      >
        <div className="grid gap-5">
          <PlaceAndDate filters={filters} change={change} />
          <div>
            <p className="mb-2 text-sm font-medium">Sort by</p>
            <SortPills sort={filters.sort} change={change} />
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}

function PlaceAndDate({ filters, change }: Props) {
  const cities = useCities();
  const hydrated = useHydrated(); // the server does not know the visitor's date
  // Keep an unknown city from the URL in the list, or the field would wrongly say "Any city".
  const options = cities.data ?? [];
  const missing = filters.city && !options.includes(filters.city) ? filters.city : null;

  return (
    <>
      <SelectField label="City" value={filters.city ?? ""} onChange={(e) => change({ city: e.target.value })}>
        <option value="">Any city</option>
        {missing && <option value={missing}>{missing}</option>}
        {options.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </SelectField>
      <TextField
        label="Date"
        type="date"
        min={hydrated ? today() : undefined}
        value={filters.date ?? ""}
        onChange={(e) => change({ date: e.target.value })}
      />
    </>
  );
}

export function SortPills({ sort = "", change }: { sort?: string; change: ChangeFilters }) {
  return (
    <PillGroup<string> label="Sort by" options={SORTS} value={sort} onChange={(value) => change({ sort: value })} />
  );
}
