const LOCALE = "en-GB";

export function formatPrice(cents: number, currency: string) {
  return new Intl.NumberFormat(LOCALE, { style: "currency", currency }).format(
    cents / 100,
  );
}

// Always in the time zone of the place, like on a train ticket. A 7:00 hike in Lisbon is
// 7:00 for everyone who looks at it, wherever they are.
export function formatDate(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`;
}

// "19.99" -> 1999. Math.round fixes float error (19.99 * 100 = 1998.9999999999998).
export function toCents(amount: string) {
  return Math.round(Number(amount) * 100);
}

// 4550 -> "45.50", for filling a price input. The reverse of toCents.
export function centsToAmount(cents: number) {
  return (cents / 100).toFixed(2);
}