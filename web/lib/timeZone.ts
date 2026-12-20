// "Europe/Lisbon" becomes "Lisbon".
export const zoneName = (timeZone: string) => timeZone.split("/").pop()!.replaceAll("_", " ");

// Every zone the browser knows, plus `include` (browsers disagree on a few old names).
export function allTimeZones(include: string) {
  const zones = Intl.supportedValuesOf("timeZone");
  return zones.includes(include) ? zones : [include, ...zones];
}

export const myTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

// A date field gives "2027-01-04T08:00" without saying where. This finds the real moment when
// clocks in that zone show 8:00, summer time included: read the text as if it were UTC, see
// what the zone's clock shows then, and correct by the difference.
export function zonedToIso(local: string, timeZone: string) {
  const guess = Date.parse(`${local}Z`);
  const shown = new Date(guess).toLocaleString("sv-SE", { timeZone }); // "2027-01-04 09:00:00"
  const offset = Date.parse(`${shown.replace(" ", "T")}Z`) - guess;
  return new Date(guess - offset).toISOString();
}
