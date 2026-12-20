// Today as YYYY-MM-DD in the visitor's own time zone. toISOString would give the UTC day.
export function today() {
  const d = new Date();
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

// "2027-01-04" becomes "Mon 4 Jan".
export function formatDay(day: string) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" })
    .format(new Date(`${day}T00:00:00`))
    .replace(",", "");
}
