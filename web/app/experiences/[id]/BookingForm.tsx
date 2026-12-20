"use client";

import { useId } from "react";
import { useParams } from "next/navigation";
import { Minus, Plus } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Odometer } from "@/components/ui/Odometer";
import { cn } from "@/lib/cn";
import { formatDate, formatPrice } from "@/lib/format";
import { loginHref } from "@/lib/nextPath";
import type { ExperienceDetail } from "@/lib/types";
import type { BookingFlow } from "./useBookingFlow";

type Props = { experience: ExperienceDetail; flow: BookingFlow };

// Date and seats. Used in the desktop panel and in the phone sheet.
export function BookingChoices({ experience, flow }: Props) {
  const name = useId(); // radio groups on the same page need different names

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-sm font-medium">Date</legend>
        <ul className="mt-2 space-y-2">
          {experience.slots.map((slot) => {
            const soldOut = slot.seatsLeft === 0;
            const selected = slot.id === flow.slot?.id;
            return (
              <li key={slot.id}>
                <label
                  className={cn(
                    "flex items-center justify-between gap-4 rounded-xl border px-4 py-3 transition-colors duration-200",
                    "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
                    selected ? "border-ink bg-sand" : "border-line bg-surface",
                    soldOut ? "text-muted" : "cursor-pointer hover:border-ink",
                  )}
                >
                  <span className="flex items-center gap-3 font-medium">
                    <input
                      type="radio"
                      name={name}
                      checked={selected}
                      disabled={soldOut}
                      onChange={() => flow.chooseSlot(slot.id)}
                      className="size-4 accent-ink"
                    />
                    {formatDate(slot.startsAt, experience.timeZone)}
                  </span>
                  <span className={cn("text-sm", !soldOut && slot.seatsLeft <= 3 ? "font-medium text-accent" : "text-muted")}>
                    {soldOut ? "Sold out" : `${slot.seatsLeft} left`}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-sm text-muted">Local time in {experience.city}</p>
      </fieldset>

      {/* Nothing to count when every date is sold out. */}
      <div className={cn("flex items-center justify-between gap-4", !flow.slot && "hidden")}>
        <div>
          <p className="text-sm font-medium">Seats</p>
          {flow.seats === flow.maxSeats && (
            // Explain the disabled plus button.
            <p className="text-sm text-muted">
              {flow.maxSeats === 10 ? "10 is the most per booking" : "That is every seat left"}
            </p>
          )}
        </div>
        <div role="group" aria-label="Number of seats" className="flex items-center gap-1">
          <StepButton label="One seat fewer" disabled={flow.seats <= 1} onClick={() => flow.setSeats(flow.seats - 1)}>
            <Minus className="size-4" aria-hidden />
          </StepButton>
          <span aria-live="polite" className="w-9 text-center text-lg font-medium tabular-nums">
            {flow.seats}
          </span>
          <StepButton
            label="One seat more"
            disabled={flow.seats >= flow.maxSeats}
            onClick={() => flow.setSeats(flow.seats + 1)}
          >
            <Plus className="size-4" aria-hidden />
          </StepButton>
        </div>
      </div>
    </div>
  );
}

// The total and the one main button. The price is complete here: nothing is added later.
export function BookingSubmit({ experience, flow }: Props) {
  const { id } = useParams<{ id: string }>();

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-medium">Total</span>
        <Odometer
          value={formatPrice(flow.totalCents, experience.currency)}
          className="font-display text-3xl font-bold"
        />
      </div>

      {flow.error && (
        <p role="alert" className="mt-3 rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {flow.error}
        </p>
      )}

      <div className="mt-4">
        {flow.role === "VISITOR" ? (
          <ButtonLink href={loginHref(`/experiences/${id}`)} size="lg" className="w-full">
            Log in to book
          </ButtonLink>
        ) : flow.role === "HOST" ? (
          <p className="rounded-xl bg-sand px-4 py-3 text-muted">
            You are logged in as a host. To book, log in with a customer account.
          </p>
        ) : (
          <Button
            size="lg"
            className="w-full"
            onClick={flow.submit}
            disabled={flow.role === "loading"}
            status={flow.status}
            loadingText="Holding your seats"
            doneText="Seats held"
          >
            Hold {flow.seats} {flow.seats === 1 ? "seat" : "seats"}
          </Button>
        )}
      </div>
      <p className="mt-3 text-center text-sm text-muted">Held for 15 minutes. You pay in the next step.</p>
    </div>
  );
}

function StepButton({ label, ...rest }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-full border border-line bg-surface transition-colors hover:bg-sand disabled:opacity-40"
      {...rest}
    />
  );
}
