import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { randomBytes } from "node:crypto";
import { prisma } from "../src/lib/prisma";
import { DatabaseStorage } from "../src/storage/database";
import { resetDb } from "./helpers";

describe("database image storage", () => {
  beforeEach(resetDb);
  afterAll(() => prisma.$disconnect());

  it("saves, reads and removes a photo byte for byte", async () => {
    const storage = new DatabaseStorage();
    const data = randomBytes(300_000); // about the size of one stored photo

    await storage.save("a.webp", data);
    expect((await storage.read("a.webp"))?.equals(data)).toBe(true);

    await storage.remove("a.webp");
    await storage.remove("a.webp"); // removing twice is fine
    expect(await storage.read("a.webp")).toBeNull();
    expect(await storage.read("never-saved.webp")).toBeNull();
  });
});
