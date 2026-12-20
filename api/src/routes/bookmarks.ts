import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../errors";
import { requireAuth, requireRole } from "../middleware/auth";

export const bookmarksRouter = Router();

const idSchema = z.uuid();

// Every route here works on the logged in customer's own bookmarks.
bookmarksRouter.use(requireAuth, requireRole("CUSTOMER"));

// Saved experiences, newest first, in the same shape as the search results.
bookmarksRouter.get("/", async (req, res) => {
  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: "desc" },
    select: {
      experience: {
        select: {
          id: true,
          title: true,
          city: true,
          priceCents: true,
          currency: true,
          durationMinutes: true,
          imageKey: true,
          timeZone: true,
          host: { select: { name: true } },
          slots: {
            where: { startsAt: { gte: new Date() } },
            orderBy: { startsAt: "asc" },
            take: 1,
            select: { startsAt: true },
          },
        },
      },
    },
  });
  res.json({ items: bookmarks.map((b) => b.experience) });
});

// PUT, not POST: saving twice gives the same result as saving once.
bookmarksRouter.put("/:experienceId", async (req, res) => {
  const experienceId = idSchema.parse(req.params.experienceId);
  const exists = await prisma.experience.findUnique({
    where: { id: experienceId },
    select: { id: true },
  });
  if (!exists) throw new AppError(404, "Experience not found", "NOT_FOUND");

  // skipDuplicates lets the database ignore a second save, even when two arrive together.
  await prisma.bookmark.createMany({
    data: [{ userId: req.user!.id, experienceId }],
    skipDuplicates: true,
  });
  res.status(204).end();
});

// Removing something that is not saved is fine too: the result is the same.
bookmarksRouter.delete("/:experienceId", async (req, res) => {
  const experienceId = idSchema.parse(req.params.experienceId);
  await prisma.bookmark.deleteMany({ where: { userId: req.user!.id, experienceId } });
  res.status(204).end();
});
