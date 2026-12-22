import { describe, it, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import sharp from "sharp";
import { app } from "../src/app";
import { prisma } from "../src/lib/prisma";
import { imageStorage } from "../src/storage";
import type { MemoryStorage } from "../src/storage/memory";
import { resetDb, loginAgent, createExperience, type Agent } from "./helpers";

const files = (imageStorage as MemoryStorage).files;

const photo = (width = 3000, height = 1500) =>
  sharp({ create: { width, height, channels: 3, background: "#b3452a" } });

const upload = (agent: Agent, id: string, body: Buffer, type = "image/jpeg") =>
  agent.put(`/experiences/${id}/image`).set("Content-Type", type).send(body);

async function setup() {
  const host = await loginAgent("HOST", "priya@example.com");
  const experience = await createExperience(host);
  return { host, id: experience.id };
}

describe("experience images", () => {
  beforeEach(async () => {
    await resetDb();
    files.clear();
  });
  afterAll(() => prisma.$disconnect());

  it("stores a smaller copy without the hidden data, and serves it", async () => {
    const { host, id } = await setup();
    const original = await photo()
      .withExif({ IFD0: { Copyright: "secret" }, IFD3: { GPSLatitude: "18/1 31/1 0/1" } })
      .jpeg()
      .toBuffer();
    expect((await sharp(original).metadata()).exif).toBeDefined(); // the test photo really has it

    const res = await upload(host, id, original).expect(200);

    const served = await request(app).get(`/images/${res.body.imageKey}`).expect(200);
    expect(served.headers["content-type"]).toBe("image/webp");
    expect(served.headers["cache-control"]).toContain("immutable");
    const meta = await sharp(served.body as Buffer).metadata();
    expect([meta.width, meta.height]).toEqual([2000, 1000]);
    expect(meta.exif).toBeUndefined();

    const detail = await request(app).get(`/experiences/${id}`);
    expect(detail.body.experience.imageKey).toBe(res.body.imageKey);
  });

  it("turns a sideways phone photo the right way up", async () => {
    const { host, id } = await setup();
    const sideways = await photo(400, 200).withMetadata({ orientation: 6 }).jpeg().toBuffer();
    const res = await upload(host, id, sideways).expect(200);
    const meta = await sharp(files.get(res.body.imageKey)).metadata();
    expect([meta.width, meta.height]).toEqual([200, 400]);
  });

  it("refuses files that only pretend to be photos", async () => {
    const { host, id } = await setup();
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><script>alert(1)</script></svg>');

    for (const [body, type] of [
      [Buffer.from("not an image"), "image/jpeg"],
      [svg, "image/svg+xml"],
      [svg, "image/png"],
      [Buffer.from("hello"), "text/plain"],
    ] as const) {
      const res = await upload(host, id, body, type);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("INVALID_IMAGE");
    }
    const big = await upload(host, id, Buffer.alloc(9 * 1024 * 1024));
    expect(big.status).toBe(413);
    expect(big.body.error.code).toBe("TOO_LARGE");
    expect(files.size).toBe(0);
  });

  it("lets only the owner change the photo", async () => {
    const { id } = await setup();
    const jpeg = await photo(50, 50).jpeg().toBuffer();
    const otherHost = await loginAgent("HOST", "other@example.com");
    const customer = await loginAgent("CUSTOMER", "rahul@example.com");

    await upload(request.agent(app), id, jpeg).expect(401);
    await upload(customer, id, jpeg).expect(403);
    await upload(otherHost, id, jpeg).expect(403);
    await otherHost.delete(`/experiences/${id}/image`).expect(403);
    expect(files.size).toBe(0);
  });

  it("leaves no old files behind", async () => {
    const { host, id } = await setup();
    const jpeg = await photo(50, 50).jpeg().toBuffer();

    const first = await upload(host, id, jpeg).expect(200);
    const second = await upload(host, id, jpeg).expect(200);
    expect([...files.keys()]).toEqual([second.body.imageKey]); // replaced
    await request(app).get(`/images/${first.body.imageKey}`).expect(404);

    await host.delete(`/experiences/${id}/image`).expect(204);
    expect(files.size).toBe(0); // removed

    await upload(host, id, jpeg).expect(200);
    await host.delete(`/experiences/${id}`).expect(204);
    expect(files.size).toBe(0); // gone with the experience
  });

  it("adds up to 4 more photos, even when 6 arrive at once", async () => {
    const { host, id } = await setup();
    const jpeg = await photo(50, 50).jpeg().toBuffer();
    const add = () => host.post(`/experiences/${id}/photos`).set("Content-Type", "image/jpeg").send(jpeg);

    const results = await Promise.all(Array.from({ length: 6 }, add));
    expect(results.map((r) => r.status).sort()).toEqual([201, 201, 201, 201, 409, 409]);
    expect(files.size).toBe(4);

    // Another host cannot delete it, not even through an experience of their own.
    const key = results.find((r) => r.status === 201)!.body.key as string;
    const other = await loginAgent("HOST", "other@example.com");
    const theirs = await createExperience(other);
    await other.delete(`/experiences/${id}/photos/${key}`).expect(403);
    await other.delete(`/experiences/${theirs.id}/photos/${key}`).expect(204);
    expect(files.has(key)).toBe(true);

    await host.delete(`/experiences/${id}/photos/${key}`).expect(204);
    expect(files.has(key)).toBe(false);
    await host.delete(`/experiences/${id}`).expect(204);
    expect(files.size).toBe(0);
  });

  it("serves smaller copies for cards, only in fixed sizes", async () => {
    const { host, id } = await setup();
    const res = await upload(host, id, await photo().jpeg().toBuffer()).expect(200);
    const small = await request(app).get(`/images/${res.body.imageKey}?w=500`).expect(200);
    expect((await sharp(small.body as Buffer).metadata()).width).toBe(640);
    const huge = await request(app).get(`/images/${res.body.imageKey}?w=99999`).expect(200);
    expect((await sharp(huge.body as Buffer).metadata()).width).toBe(2000); // the original
  });

  it("never reads files outside its own folder", async () => {
    await request(app).get("/images/..%2F..%2F.env").expect(404);
    await request(app).get("/images/package.json").expect(404);
  });
});
