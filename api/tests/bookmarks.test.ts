import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { resetDb, loginAgent, createExperience, addSlot } from "./helpers";

async function setup() {
  const host = await loginAgent("HOST", "priya@example.com");
  const walk = await createExperience(host, { title: "Old Town Food Walk" });
  const boat = await createExperience(host, { title: "Harbour Boat Cruise" });
  await addSlot(host, walk.id);
  const customer = await loginAgent("CUSTOMER", "rahul@example.com");
  return { host, customer, walk, boat };
}

const savedIds = (res: { body: { items: { id: string }[] } }) => res.body.items.map((e) => e.id);

describe("bookmarks", () => {
  beforeEach(resetDb);
  afterAll(() => prisma.$disconnect());

  it("saves, lists newest first and removes", async () => {
    const { customer, walk, boat } = await setup();

    await customer.put(`/bookmarks/${walk.id}`).expect(204);
    await customer.put(`/bookmarks/${boat.id}`).expect(204);
    const list = await customer.get("/bookmarks").expect(200);
    expect(savedIds(list)).toEqual([boat.id, walk.id]);
    expect(list.body.items[1].slots).toHaveLength(1); // the next date
    expect(list.body.items[0].slots).toHaveLength(0); // still listed without dates

    await customer.delete(`/bookmarks/${boat.id}`).expect(204);
    await customer.delete(`/bookmarks/${boat.id}`).expect(204); // removing twice is fine
    expect(savedIds(await customer.get("/bookmarks"))).toEqual([walk.id]);
  });

  it("counts saving twice as once, even at the same moment", async () => {
    const { customer, walk } = await setup();

    const results = await Promise.all(
      Array.from({ length: 5 }, () => customer.put(`/bookmarks/${walk.id}`)),
    );

    expect(results.map((r) => r.status)).toEqual([204, 204, 204, 204, 204]);
    expect(await prisma.bookmark.count()).toBe(1);
  });

  it("keeps everyone's bookmarks apart", async () => {
    const { customer, walk } = await setup();
    await customer.put(`/bookmarks/${walk.id}`).expect(204);

    const other = await loginAgent("CUSTOMER", "anna@example.com");
    expect(savedIds(await other.get("/bookmarks"))).toEqual([]);
    await other.delete(`/bookmarks/${walk.id}`).expect(204);
    expect(savedIds(await customer.get("/bookmarks"))).toEqual([walk.id]);
  });

  it("is only for logged in customers and real experiences", async () => {
    const { host, customer, walk } = await setup();

    await request(app).get("/bookmarks").expect(401);
    await host.put(`/bookmarks/${walk.id}`).expect(403);
    await customer.put("/bookmarks/00000000-0000-4000-8000-000000000000").expect(404);
  });

  it("disappears when the host deletes the experience", async () => {
    const { host, customer, boat } = await setup();
    await customer.put(`/bookmarks/${boat.id}`).expect(204);

    await host.delete(`/experiences/${boat.id}`).expect(204);

    expect(savedIds(await customer.get("/bookmarks"))).toEqual([]);
  });
});
