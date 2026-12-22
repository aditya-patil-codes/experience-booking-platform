import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import {
  resetDb,
  loginAgent,
  createExperience,
  addSlot,
  experiencePayload,
} from "./helpers";

describe("experiences", () => {
  beforeEach(resetDb);
  afterAll(() => prisma.$disconnect());

  it("requires login to create an experience", async () => {
    const res = await request(app)
      .post("/experiences")
      .send(experiencePayload());
    expect(res.status).toBe(401);
  });

  it("forbids customers from creating experiences", async () => {
    const customer = await loginAgent("CUSTOMER", "rahul@example.com");
    const res = await customer.post("/experiences").send(experiencePayload());
    expect(res.status).toBe(403);
  });

  it("lets a host create an experience", async () => {
    const host = await loginAgent("HOST", "priya@example.com");
    const res = await host.post("/experiences").send(experiencePayload());
    expect(res.status).toBe(201);
    expect(res.body.experience.title).toBe("Old Town Food Walk");
  });

  it("rejects a negative price", async () => {
    const host = await loginAgent("HOST", "priya@example.com");
    const res = await host
      .post("/experiences")
      .send(experiencePayload({ priceCents: -5 }));
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("stops another host from editing someone else's experience", async () => {
    const owner = await loginAgent("HOST", "priya@example.com");
    const other = await loginAgent("HOST", "other@example.com");
    const exp = await createExperience(owner);
    const res = await other
      .patch(`/experiences/${exp.id}`)
      .send({ priceCents: 1 });
    expect(res.status).toBe(403);
  });

  it("lets the owner update the price", async () => {
    const owner = await loginAgent("HOST", "priya@example.com");
    const exp = await createExperience(owner);
    const res = await owner
      .patch(`/experiences/${exp.id}`)
      .send({ priceCents: 5000 });
    expect(res.status).toBe(200);
    expect(res.body.experience.priceCents).toBe(5000);
  });

  it("rejects a slot in the past", async () => {
    const host = await loginAgent("HOST", "priya@example.com");
    const exp = await createExperience(host);
    const res = await host
      .post(`/experiences/${exp.id}/slots`)
      .send({ startsAt: "2020-01-01T10:00:00Z", capacity: 8 });
    expect(res.status).toBe(400);
  });

  it("search filters by city", async () => {
    const host = await loginAgent("HOST", "priya@example.com");
    const berlin = await createExperience(host, { city: "Berlin" });
    const paris = await createExperience(host, { city: "Paris" });
    await addSlot(host, berlin.id);
    await addSlot(host, paris.id);
    const res = await request(app).get("/experiences?city=Berlin");
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.items[0].city).toBe("Berlin");
  });

  it("search paginates results", async () => {
    const host = await loginAgent("HOST", "priya@example.com");
    for (let i = 0; i < 3; i++) {
      const exp = await createExperience(host, {
        title: `Walk number ${i + 1}`,
      });
      await addSlot(host, exp.id, 7 + i);
    }
    const res = await request(app).get("/experiences?limit=2&page=1");
    expect(res.body.items).toHaveLength(2);
    expect(res.body.total).toBe(3);
    expect(res.body.totalPages).toBe(2);
  });

  it("rejects an oversized page limit", async () => {
    const res = await request(app).get("/experiences?limit=1000");
    expect(res.status).toBe(400);
  });

  it("hides experiences that have no upcoming slot", async () => {
    const host = await loginAgent("HOST", "priya@example.com");
    await createExperience(host);
    const res = await request(app).get("/experiences");
    expect(res.body.total).toBe(0);
  });

  it("blocks deleting an experience that has bookings", async () => {
    const host = await loginAgent("HOST", "priya@example.com");
    const customer = await loginAgent("CUSTOMER", "rahul@example.com");
    const exp = await createExperience(host);
    const slot = await addSlot(host, exp.id);
    const me = await customer.get("/auth/me");
    await prisma.booking.create({
      data: { userId: me.body.user.id, slotId: slot.id, seats: 1 },
    });
    const res = await host.delete(`/experiences/${exp.id}`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("HAS_BOOKINGS");
  });

  it("saves the plan, the meeting point and a real time zone", async () => {
    const host = await loginAgent("HOST", "priya@example.com");
    const details = {
      timeZone: "Europe/Lisbon",
      planSteps: ["Meet at the station", "Walk along the river"],
      included: ["Coffee"],
      meetingPoint: "Cais do Sodré",
    };
    const exp = await createExperience(host, details);
    const res = await request(app).get(`/experiences/${exp.id}`);
    expect(res.body.experience).toMatchObject(details);

    for (const timeZone of ["Lisbon", "+01:00", "Europe/Nowhere"]) {
      const bad = await host.patch(`/experiences/${exp.id}`).send({ timeZone });
      expect(bad.status).toBe(400);
    }
  });

  it("sorts and filters prices across currencies", async () => {
    const host = await loginAgent("HOST", "priya@example.com");
    // ₹160 is about €1.57, so it is the cheapest even though 16000 is the biggest number.
    const rupees = await createExperience(host, { priceCents: 16000, currency: "INR" });
    const euros = await createExperience(host, { priceCents: 9450, currency: "EUR" });
    const pounds = await createExperience(host, { priceCents: 5000, currency: "GBP" });
    for (const e of [rupees, euros, pounds]) await addSlot(host, e.id);

    const ids = async (query: Record<string, string>) =>
      (await request(app).get("/experiences").query(query)).body.items.map((e: { id: string }) => e.id);

    expect(await ids({ sort: "price_desc" })).toEqual([euros.id, pounds.id, rupees.id]);
    expect(await ids({ sort: "price_asc" })).toEqual([rupees.id, pounds.id, euros.id]);
    expect(await ids({ maxPrice: "6000" })).toEqual(expect.arrayContaining([rupees.id, pounds.id]));
    expect(await ids({ maxPrice: "6000" })).not.toContain(euros.id);

    // A host changes the currency only: the order follows.
    await host.patch(`/experiences/${rupees.id}`).send({ currency: "EUR" }).expect(200);
    expect((await ids({ sort: "price_desc" }))[0]).toBe(rupees.id);
  });

  it("finds every search word in any order, in the title, description or city", async () => {
    const host = await loginAgent("HOST", "priya@example.com");
    const walk = await createExperience(host, { title: "Old Town Food Walk", city: "Berlin" });
    const other = await createExperience(host, { title: "Old Town Food Walk", city: "Lisbon" });
    await addSlot(host, walk.id);
    await addSlot(host, other.id);

    const found = await request(app).get("/experiences").query({ q: "berlin  WALK food" });
    expect(found.body.items.map((e: { id: string }) => e.id)).toEqual([walk.id]);

    const none = await request(app).get("/experiences").query({ q: "berlin kayak" });
    expect(none.body.total).toBe(0);
  });

  it("lists cities with upcoming slots, sorted and without duplicates", async () => {
    const host = await loginAgent("HOST", "priya@example.com");

    const lisbon = await createExperience(host, { city: "Lisbon" });
    const berlin1 = await createExperience(host, { city: "Berlin" });
    const berlin2 = await createExperience(host, { city: "Berlin" });
    await createExperience(host, { city: "Paris" }); // no slot, so it must not appear

    await addSlot(host, lisbon.id);
    await addSlot(host, berlin1.id);
    await addSlot(host, berlin2.id);

    const res = await request(app).get("/experiences/cities");

    expect(res.status).toBe(200);
    expect(res.body.cities).toEqual(["Berlin", "Lisbon"]);
    expect(res.body.counts).toEqual([
      { city: "Berlin", count: 2 },
      { city: "Lisbon", count: 1 },
    ]);
  });

  it("shows seats left per slot, ignoring expired holds", async () => {
    const host = await loginAgent("HOST", "priya@example.com");
    const exp = await createExperience(host);
    const slotA = await addSlot(host, exp.id, 7, 5);
    const slotB = await addSlot(host, exp.id, 8, 3);

    const customer = await loginAgent("CUSTOMER", "rahul@example.com");
    await customer
      .post("/bookings")
      .send({ slotId: slotA.id, seats: 2 })
      .expect(201);
    const old = await customer
      .post("/bookings")
      .send({ slotId: slotA.id, seats: 1 })
      .expect(201);
    await prisma.booking.update({
      where: { id: old.body.booking.id },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    const res = await request(app).get(`/experiences/${exp.id}`);

    expect(res.status).toBe(200);
    const seatsLeft = Object.fromEntries(
      res.body.experience.slots.map((s: { id: string; seatsLeft: number }) => [
        s.id,
        s.seatsLeft,
      ]),
    );
    expect(seatsLeft).toEqual({ [slotA.id]: 3, [slotB.id]: 3 });
  });
  it("host dashboard lists only my experiences with seat counts", async () => {
    const me = await loginAgent("HOST", "priya@example.com");
    const other = await loginAgent("HOST", "other@example.com");

    const mine = await createExperience(me, { title: "My Food Walk" });
    await createExperience(other, { title: "Someone Else's Tour" });
    const slot = await addSlot(me, mine.id, 7, 8);

    const customer = await loginAgent("CUSTOMER", "rahul@example.com");
    await customer
      .post("/bookings")
      .send({ slotId: slot.id, seats: 3 })
      .expect(201);

    const res = await me.get("/experiences/mine");

    expect(res.status).toBe(200);
    expect(res.body.experiences).toHaveLength(1);
    expect(res.body.experiences[0].title).toBe("My Food Walk");
    expect(res.body.experiences[0].slots[0]).toMatchObject({
      capacity: 8,
      seatsTaken: 3,
      seatsLeft: 5,
    });
  });

  it("host dashboard is for hosts only", async () => {
    const customer = await loginAgent("CUSTOMER", "rahul@example.com");
    const res = await customer.get("/experiences/mine");
    expect(res.status).toBe(403);
  });
});
