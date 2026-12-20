import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { AppError } from "../errors";
import { prisma } from "../lib/prisma";
import { imageStorage } from "../storage";

const FORMATS = ["jpeg", "png", "webp"];
const MAX_SIDE = 2000; // pixels, enough for a large screen
const MAX_PIXELS = 50_000_000; // a tiny file can unpack into a gigantic picture and eat all memory

// Never store what was uploaded. We open it, draw it again and save our own copy. That proves
// it is a real image, makes it small, and drops hidden data like the GPS position of the photo.
async function cleanImage(upload: Buffer) {
  try {
    const image = sharp(upload, { limitInputPixels: MAX_PIXELS });
    const { format } = await image.metadata(); // read from the bytes, not from the file name
    if (!FORMATS.includes(format)) throw new Error(`format ${format}`);
    return await image
      .rotate() // phones store "turn me" as a note. Turn it now, because the note gets dropped
      .resize(MAX_SIDE, MAX_SIDE, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new AppError(400, "Use a JPG, PNG or WebP photo", "INVALID_IMAGE");
  }
}

export async function setExperienceImage(experience: { id: string; imageKey: string | null }, upload: Buffer) {
  const data = await cleanImage(upload);

  // A new name for every upload: browsers may then keep an image forever,
  // because what a name points to never changes.
  const key = `${randomUUID()}.webp`;

  // New file first, then the database, then the old file. If we crash in between, the worst
  // case is a file nobody uses, never an experience that points to a missing photo.
  await imageStorage.save(key, data);
  await prisma.experience.update({ where: { id: experience.id }, data: { imageKey: key } });
  await removeImage(experience.imageKey);
  return key;
}

export async function clearExperienceImage(experience: { id: string; imageKey: string | null }) {
  await prisma.experience.update({ where: { id: experience.id }, data: { imageKey: null } });
  await removeImage(experience.imageKey);
}

export const MAX_GALLERY = 4;

export async function addGalleryImage(experienceId: string, upload: Buffer) {
  const data = await cleanImage(upload);
  const key = `${randomUUID()}.webp`;
  await imageStorage.save(key, data);

  // Check the limit and add the photo in one step, so two uploads at once cannot both
  // take the last place.
  const added = await prisma.$executeRaw`
    UPDATE "Experience" SET "galleryKeys" = array_append("galleryKeys", ${key})
    WHERE id = ${experienceId} AND cardinality("galleryKeys") < ${MAX_GALLERY}`;
  if (added === 0) {
    await removeImage(key);
    throw new AppError(409, `You can add up to ${MAX_GALLERY} more photos`, "TOO_MANY_PHOTOS");
  }
  return key;
}

export async function removeGalleryImage(experienceId: string, key: string) {
  const removed = await prisma.$executeRaw`
    UPDATE "Experience" SET "galleryKeys" = array_remove("galleryKeys", ${key})
    WHERE id = ${experienceId} AND ${key} = ANY("galleryKeys")`;
  // Only delete the file when it really belonged to this experience.
  if (removed > 0) await removeImage(key);
}

// A leftover file is harmless, so failing to delete one must not fail the request.
export async function removeImage(key: string | null) {
  if (!key) return;
  try {
    await imageStorage.remove(key);
  } catch (err) {
    console.error(`Could not remove image ${key}`, err);
  }
}
