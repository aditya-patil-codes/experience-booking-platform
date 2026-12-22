import { prisma } from "../lib/prisma";
import type { ImageStorage } from "./storage";

// Keeps photos in a Postgres table. Not what big sites do, because files make a database
// bigger and slower to back up, but it needs no extra service. Photos are small after
// cleanImage (a few hundred KB) and browsers cache them for a year, so for a demo this is fine.
// With many photos, switch IMAGE_STORAGE to "s3": nothing else changes.
export class DatabaseStorage implements ImageStorage {
  async save(key: string, data: Buffer) {
    await prisma.storedImage.create({ data: { key, data: new Uint8Array(data) } });
  }

  async read(key: string) {
    const image = await prisma.storedImage.findUnique({ where: { key } });
    return image ? Buffer.from(image.data) : null;
  }

  async remove(key: string) {
    await prisma.storedImage.deleteMany({ where: { key } }); // fine when it is already gone
  }
}
