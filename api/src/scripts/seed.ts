import "dotenv/config";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma";
import type { Prisma } from "../../generated/prisma/client";
import { ACTIVITIES, CITIES, type City } from "./seedData";

// Small seeded random generator, so every run produces the same data
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(42);
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(rand() * arr.length)]!;
}

const DAY = 24 * 60 * 60 * 1000;

type ExpRow = Prisma.ExperienceCreateManyInput & { id: string };
type SlotRow = { id: string; experienceId: string; startsAt: Date; capacity: number };

// The UTC moment of a wall clock time in a city. "7:00 in Lisbon" is not the same moment as
// "7:00 in Berlin", and the difference changes with summer time, so we ask Intl.
function zonedTime(daysAhead: number, hour: number, minute: number, timeZone: string) {
  const day = new Date(Date.now() + daysAhead * DAY);
  const guess = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hour, minute);
  const shown = new Date(guess).toLocaleString("sv-SE", { timeZone }); // "2027-01-04 08:00:00"
  const offset = Date.parse(`${shown.replace(" ", "T")}Z`) - guess;
  return new Date(guess - offset);
}

// Each host lives in one city and offers experiences there. The first round gives every city
// every activity once, later rounds use the second title.
function buildRows(hosts: { id: string; city: City }[], count: number, minSlots: number, maxSlots: number) {
  const experiences: ExpRow[] = [];
  const slots: SlotRow[] = [];
  for (let i = 0; i < count; i++) {
    const host = hosts[i % hosts.length]!;
    const round = Math.floor(i / hosts.length);
    const activity = ACTIVITIES[round % ACTIVITIES.length]!;
    const variant = Math.floor(round / ACTIVITIES.length) % 2;
    const { city } = host;
    const id = randomUUID();
    const price = int(activity.price[0] * 2, activity.price[1] * 2) * 50;
    experiences.push({
      id,
      hostId: host.id,
      title: activity.titles(city)[variant]!,
      description: activity.about(city),
      city: city.name,
      timeZone: city.timeZone,
      planSteps: activity.steps(city),
      included: activity.included,
      meetingPoint: city.meet[activity.meet],
      priceCents: price,
      priceEurCents: price, // the samples are all in euros
      durationMinutes: pick(activity.minutes),
      createdAt: new Date(Date.now() - int(0, 180 * 24) * 60 * 60 * 1000),
    });
    const days = new Set<number>(); // never two dates on the same day
    const n = int(minSlots, maxSlots);
    while (days.size < n) days.add(int(2, 75));
    for (const d of days) {
      const startsAt = zonedTime(d, pick(activity.hours), pick([0, 30]), city.timeZone);
      slots.push({ id: randomUUID(), experienceId: id, startsAt, capacity: int(6, activity.maxGroup) });
    }
  }
  return { experiences, slots };
}

async function insertAll(rows: { experiences: ExpRow[]; slots: SlotRow[] }) {
  for (let i = 0; i < rows.experiences.length; i += 1000) {
    await prisma.experience.createMany({ data: rows.experiences.slice(i, i + 1000) });
  }
  for (let i = 0; i < rows.slots.length; i += 1000) {
    await prisma.slot.createMany({ data: rows.slots.slice(i, i + 1000) });
  }
}

async function ensureUser(email: string, name: string, role: "HOST" | "CUSTOMER", passwordHash: string) {
  return prisma.user.upsert({
    where: { email },
    update: { name },
    create: { email, name, role, passwordHash },
  });
}

// Removes everything these hosts have, including bookings and payments made on it.
async function wipeHostData(hostIds: string[]) {
  const booking = { slot: { experience: { hostId: { in: hostIds } } } };
  await prisma.ledgerEntry.deleteMany({ where: { payment: { booking } } });
  await prisma.payment.deleteMany({ where: { booking } });
  await prisma.booking.deleteMany({ where: booking });
  await prisma.slot.deleteMany({ where: { experience: { hostId: { in: hostIds } } } });
  await prisma.experience.deleteMany({ where: { hostId: { in: hostIds } } });
}

async function main() {
  const mode = process.argv[2];
  const passwordHash = await bcrypt.hash("password123", 4);

  if (mode === "demo") {
    await ensureUser("demo@example.com", "Demo Customer", "CUSTOMER", passwordHash);
    const hosts: { id: string; city: City }[] = [];
    for (const [i, city] of CITIES.entries()) {
      const user = await ensureUser(`host${i + 1}@example.com`, city.host, "HOST", passwordHash);
      hosts.push({ id: user.id, city });
    }
    await wipeHostData(hosts.map((h) => h.id));
    const rows = buildRows(hosts, 200, 3, 5);
    await insertAll(rows);

    // Some seats are taken already, or every date would look empty. CONFIRMED and not PAID,
    // because no payment exists for them.
    const guest = await ensureUser("guests@example.com", "Sample Guests", "CUSTOMER", passwordHash);
    const bookings = rows.slots
      .map((slot) => ({ slotId: slot.id, seats: Math.min(slot.capacity, int(0, Math.ceil(slot.capacity * 1.1))) }))
      .filter((b) => b.seats > 0)
      .map((b) => ({ ...b, userId: guest.id, status: "CONFIRMED" as const }));
    await prisma.booking.createMany({ data: bookings });
    console.log(`Seeded 10 hosts, 200 experiences, ${rows.slots.length} dates and ${bookings.length} sample bookings.`);
  } else if (mode === "bulk") {
    const host = await ensureUser("bulk-host@example.com", "Bulk Host", "HOST", passwordHash);
    await wipeHostData([host.id]);
    await insertAll(buildRows(CITIES.map((city) => ({ id: host.id, city })), 20000, 2, 2));
    console.log("Seeded 20,000 bulk experiences with 40,000 slots.");
  } else if (mode === "clean") {
    const host = await prisma.user.findUnique({ where: { email: "bulk-host@example.com" } });
    if (host) {
      await wipeHostData([host.id]);
      await prisma.user.delete({ where: { id: host.id } });
    }
    console.log("Removed bulk data.");
  } else {
    console.error("Usage: tsx src/scripts/seed.ts demo | bulk | clean");
    process.exitCode = 1;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());