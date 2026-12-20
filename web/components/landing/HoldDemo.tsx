"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const CAPACITY = 8;
const BOOKED = 3; // seats other guests already paid for
const HOLD_SECONDS = 15 * 60; // the same 15 minutes as HOLD_MINUTES in the API

type Phase = "pick" | "held" | "refused" | "expired";

// A small working model of the real booking rules. It never talks to the API.
export function HoldDemo() {
  const [seats, setSeats] = useState(2);
  const [phase, setPhase] = useState<Phase>("pick");
  const [left, setLeft] = useState(HOLD_SECONDS);

  const holding = phase === "held" || phase === "refused";
  const free = CAPACITY - BOOKED - (holding ? seats : 0);

  useEffect(() => {
    if (!holding) return;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [holding]);

  const hold = () => {
    setLeft(HOLD_SECONDS);
    setPhase("held");
  };

  const seatWord = seats === 1 ? "seat" : "seats";
  const message = {
    pick: `${free} of ${CAPACITY} seats are free. Choose how many you want.`,
    held: `${seats} ${seatWord} held for you. Nobody else can take ${seats === 1 ? "it" : "them"} while you pay.`,
    refused: `Another guest just asked for ${free + 1} seats and was told no, because only ${free} ${free === 1 ? "is" : "are"} free.`,
    expired: `You did not pay in time, so your ${seatWord} went back on sale.`,
  }[phase];

  const main = {
    pick: { label: `Hold ${seats} ${seatWord}`, run: hold },
    held: { label: "Let another guest try", run: () => setPhase("refused") },
    refused: { label: "Skip 15 minutes", run: () => setPhase("expired") },
    expired: { label: "Start again", run: () => setPhase("pick") },
  }[phase];

  return (
    <section
      aria-labelledby="hold-heading"
      className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pt-20 lg:grid-cols-[5fr_6fr] lg:gap-20 lg:pt-28"
    >
      <div className="reveal">
        <h2 id="hold-heading" className="text-4xl font-bold sm:text-5xl">
          Your seats wait while you pay
        </h2>
        <p className="mt-5 max-w-[46ch] text-lg text-muted">
          When you book, Wonderly holds your seats for 15 minutes. The last seat can only go to one
          person, even if two people click at the same moment.
        </p>
      </div>

      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-9">
        <div className="flex items-baseline justify-between gap-4">
          <p className="font-medium">Try it. Nothing gets booked.</p>
          <p
            className={cn(
              "font-display text-3xl font-bold tabular-nums transition-colors duration-300",
              holding ? "text-accent" : "text-muted/50",
            )}
          >
            <span className="sr-only">Time left on the hold: </span>
            {phase === "expired" ? "0:00" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}
          </p>
        </div>

        <ul aria-label={`${BOOKED} booked, ${holding ? seats : 0} held by you, ${free} free`} className="mt-7 grid grid-cols-4 gap-3">
          {Array.from({ length: CAPACITY }, (_, i) => {
            const state = i < BOOKED ? "Booked" : holding && i < BOOKED + seats ? "Yours" : "Free";
            return (
              <li
                key={i}
                className={cn(
                  "flex h-16 items-center justify-center rounded-xl border text-sm font-medium transition-[background-color,border-color,color] duration-300 sm:h-20",
                  state === "Booked" && "border-transparent bg-sand text-muted",
                  state === "Yours" && "border-accent bg-accent text-white",
                  state === "Free" && "border-line text-ink",
                )}
                style={{ transitionDelay: `${i * 35}ms` }}
              >
                {state}
              </li>
            );
          })}
        </ul>

        <p aria-live="polite" className="mt-6 min-h-14 text-lg">
          {message}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-5">
          <Button onClick={main.run}>{main.label}</Button>
          {phase === "pick" && (
            <div role="group" aria-label="Number of seats" className="flex items-center gap-1">
              <StepButton label="One seat fewer" disabled={seats === 1} onClick={() => setSeats(seats - 1)}>
                <Minus className="size-4" aria-hidden />
              </StepButton>
              <span className="w-8 text-center text-lg font-medium tabular-nums">{seats}</span>
              <StepButton label="One seat more" disabled={seats === 4} onClick={() => setSeats(seats + 1)}>
                <Plus className="size-4" aria-hidden />
              </StepButton>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function StepButton({ label, ...rest }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-full border border-line transition-colors hover:bg-sand disabled:opacity-40"
      {...rest}
    />
  );
}
