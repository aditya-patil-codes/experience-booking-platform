import { Check, MapPin } from "lucide-react";
import type { ExperienceDetail } from "@/lib/types";

// Everything here is optional for hosts, so each part only shows when there is something in it.
export function Plan({ experience }: { experience: ExperienceDetail }) {
  const { planSteps, included, meetingPoint, city } = experience;

  return (
    <>
      {planSteps.length > 0 && (
        <section aria-labelledby="plan-heading" className="mt-14">
          <h2 id="plan-heading" className="text-2xl font-bold">
            The plan
          </h2>
          <ol className="mt-5">
            {planSteps.map((step, i) => (
              // A dot for each step and a line to the next one, like stops on a train line.
              <li key={i} className="relative pb-6 pl-8 text-lg last:pb-0">
                {i < planSteps.length - 1 && <span aria-hidden className="absolute top-3 bottom-[-0.75rem] left-[0.4375rem] w-0.5 bg-line" />}
                <span aria-hidden className="absolute top-1.5 left-0 size-4 rounded-full border-[3px] border-ink bg-paper" />
                {step}
              </li>
            ))}
          </ol>
        </section>
      )}

      {included.length > 0 && (
        <section aria-labelledby="included-heading" className="mt-14">
          <h2 id="included-heading" className="text-2xl font-bold">
            What is included
          </h2>
          <ul className="mt-5 grid gap-x-8 gap-y-3 text-lg sm:grid-cols-2">
            {included.map((item, i) => (
              <li key={i} className="flex gap-3">
                <Check className="mt-1 size-5 shrink-0 text-success" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {meetingPoint && (
        <section aria-labelledby="meet-heading" className="mt-14">
          <h2 id="meet-heading" className="text-2xl font-bold">
            Where you meet
          </h2>
          <p className="mt-4 flex gap-3 text-lg">
            <MapPin className="mt-1 size-5 shrink-0" aria-hidden />
            <span>
              {meetingPoint}, {city}
              <br />
              <a
                href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(`${meetingPoint}, ${city}`)}`}
                target="_blank"
                rel="noreferrer"
                className="text-base font-medium underline underline-offset-4"
              >
                Find it on the map (opens a new tab)
              </a>
            </span>
          </p>
        </section>
      )}
    </>
  );
}
