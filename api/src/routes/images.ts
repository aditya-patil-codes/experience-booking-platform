import { Router } from "express";
import { AppError } from "../errors";
import { imageStorage } from "../storage";

export const imagesRouter = Router();

// Only names we could have made ourselves. This also stops tricks like "../../.env".
const KEY = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.webp$/;

imagesRouter.get("/:key", async (req, res) => {
  const data = KEY.test(req.params.key) ? await imageStorage.read(req.params.key) : null;
  if (!data) throw new AppError(404, "Image not found", "NOT_FOUND");
  res
    .set("Content-Type", "image/webp")
    .set("Cache-Control", "public, max-age=31536000, immutable")
    .send(data);
});
