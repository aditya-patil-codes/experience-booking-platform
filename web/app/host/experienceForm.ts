import { centsToAmount, toCents } from "@/lib/format";
import { toLines, type ExperienceFormValues } from "@/lib/schemas";
import { myTimeZone } from "@/lib/timeZone";
import type { Experience, NewExperience } from "@/lib/types";

// The form and the API describe the same experience a little differently: the form has a price
// like "45.50" and one line per step, the API has cents and lists. Both directions live here.

// Smart defaults: the most common choices are already filled in.
export const emptyForm = (): ExperienceFormValues => ({
  title: "",
  description: "",
  city: "",
  price: "",
  currency: "EUR",
  durationMinutes: 120,
  timeZone: myTimeZone(),
  plan: "",
  included: "",
  meetingPoint: "",
});

export const toForm = (e: Experience): ExperienceFormValues => ({
  title: e.title,
  description: e.description,
  city: e.city,
  price: centsToAmount(e.priceCents),
  // The API only ever stores one of CURRENCIES, so this cast is safe.
  currency: e.currency as ExperienceFormValues["currency"],
  durationMinutes: e.durationMinutes,
  timeZone: e.timeZone,
  plan: e.planSteps.join("\n"),
  included: e.included.join("\n"),
  meetingPoint: e.meetingPoint ?? "",
});

export const toApi = ({ price, plan, included, meetingPoint, ...rest }: ExperienceFormValues): NewExperience => ({
  ...rest,
  priceCents: toCents(price),
  planSteps: toLines(plan),
  included: toLines(included),
  meetingPoint: meetingPoint || null,
});

const API_FIELD: Record<keyof ExperienceFormValues, keyof NewExperience> = {
  title: "title",
  description: "description",
  city: "city",
  price: "priceCents",
  currency: "currency",
  durationMinutes: "durationMinutes",
  timeZone: "timeZone",
  plan: "planSteps",
  included: "included",
  meetingPoint: "meetingPoint",
};

// Only the fields the host changed, so an old browser tab cannot overwrite newer edits.
export function changedFields(
  values: ExperienceFormValues,
  dirty: Partial<Record<keyof ExperienceFormValues, boolean>>,
): Partial<NewExperience> {
  const all = toApi(values);
  const keys = (Object.keys(API_FIELD) as (keyof ExperienceFormValues)[]).filter((k) => dirty[k]);
  return Object.fromEntries(keys.map((k) => [API_FIELD[k], all[API_FIELD[k]]]));
}
