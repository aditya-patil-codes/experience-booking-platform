"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { ACTIVITIES, activityFor } from "@/lib/photos";
import { toCents } from "@/lib/format";
import { PhotoCard } from "@/components/PhotoCard";

const isPrice = (value: string) => /^\d{1,4}(\.\d{1,2})?$/.test(value);

// Live preview: the card on the right changes while you type.
export function HostPreview() {
  const [kind, setKind] = useState("Pottery Workshop");
  const [city, setCity] = useState("Lisbon");
  const [price, setPrice] = useState("45");
  const [cents, setCents] = useState(4500); // the last valid price, so the card never shows nonsense

  const changePrice = (value: string) => {
    setPrice(value);
    if (isPrice(value)) setCents(toCents(value));
  };

  const place = city.trim() || "Your city";
  const title = `Evening ${kind} in ${place}`;

  return (
    <section aria-labelledby="host-heading" className="mt-28 bg-sand py-20 lg:mt-40 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[1fr_20rem] lg:gap-24">
        <div>
          <h2 id="host-heading" className="text-4xl font-bold sm:text-5xl">
            Good at something? Host it.
          </h2>
          <p className="mt-5 max-w-[48ch] text-lg text-muted">
            Choose your price, your dates and how many people can come. Try it here first.
          </p>

          <div className="mt-9 grid max-w-xl gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <SelectField label="What would you host?" value={kind} onChange={(e) => setKind(e.target.value)}>
                {ACTIVITIES.map((a) => (
                  <option key={a.match} value={a.match}>
                    {a.match}
                  </option>
                ))}
              </SelectField>
            </div>
            <TextField label="City" value={city} maxLength={30} onChange={(e) => setCity(e.target.value)} />
            <TextField
              label="Price per seat in euros"
              inputMode="decimal"
              value={price}
              onChange={(e) => changePrice(e.target.value)}
              error={isPrice(price) ? undefined : "Use numbers only, like 45 or 45.50"}
            />
          </div>

          <ButtonLink href="/register" variant="secondary" size="lg" className="mt-9">
            Create a host account
          </ButtonLink>
        </div>

        <div className="mx-auto w-full max-w-80 rounded-3xl bg-paper p-4 pb-6">
          <p className="mb-3 text-sm text-muted">Preview of your card</p>
          <PhotoCard
            title={title}
            city={place}
            priceCents={cents}
            currency="EUR"
            durationMinutes={120}
            photo={activityFor(kind)?.photo}
          />
        </div>
      </div>
    </section>
  );
}
