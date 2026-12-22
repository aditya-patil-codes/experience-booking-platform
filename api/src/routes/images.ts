import { Router } from "express";
import sharp from "sharp";
import { AppError } from "../errors";
import { imageStorage } from "../storage";

export const imagesRouter = Router();

// Only names we could have made ourselves. This also stops tricks like "../../.env".
const KEY = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.webp$/;

// A few fixed widths, so a card does not download a 2000 pixel photo. Only these, or anyone
// could make the server resize to thousands of sizes.
const WIDTHS = [320, 640, 960, 1280];

imagesRouter.get("/:key", async (req, res) => {
  const original = KEY.test(req.params.key) ? await imageStorage.read(req.params.key) : null;
  if (!original) throw new AppError(404, "Image not found", "NOT_FOUND");
  const asked = Number(req.query.w);
  const width = WIDTHS.find((w) => w >= asked);
  const data = width
    ? await sharp(original).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()
    : original;
  res
    .set("Content-Type", "image/webp")
    .set("Cache-Control", "public, max-age=31536000, immutable")
    .send(data);
});
