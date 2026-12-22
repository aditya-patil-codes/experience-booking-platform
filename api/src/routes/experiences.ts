import express, { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../errors";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import type { Prisma } from "../../generated/prisma/client";
import { seatsTakenBySlot } from "../services/bookings";
import { toEurCents } from "../lib/currency";
import { addGalleryImage, clearExperienceImage, removeGalleryImage, removeImage, setExperienceImage } from "../services/images";

export const experiencesRouter = Router();

const idSchema = z.uuid()
const currencySchema = z.enum(["EUR","USD","INR","GBP"])

// "Europe/Berlin" is fine, "Berlin" or "+01:00" is not. Node knows the full list.
function isTimeZone(value: string) {
  if (!/^[A-Za-z_]+\/[A-Za-z0-9_+\-/]+$/.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

const lines = z.array(z.string().trim().min(1).max(200)).max(12);

const baseSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(5000),
  city: z.string().trim().min(2).max(80),
  priceCents: z.number().int().min(0).max(1_000_000),
  currency: currencySchema,
  durationMinutes: z.number().int().min(15).max(1440),
  timeZone: z.string().refine(isTimeZone, "Choose a time zone from the list"),
  planSteps: lines,
  included: lines,
  meetingPoint: z.string().trim().max(200).nullable(),
});

const createSchema = baseSchema.extend({
    currency: currencySchema.default("EUR"),
    timeZone: baseSchema.shape.timeZone.default("Europe/Berlin"),
    planSteps: lines.default([]),
    included: lines.default([]),
    meetingPoint: baseSchema.shape.meetingPoint.default(null),
})

const updateSchema = baseSchema.partial().refine((v)=> Object.keys(v).length >0 , "Provide at least one Field")

const slotSchema = z.object({
    startsAt:z.coerce.date().refine((d)=>d.getTime()>Date.now(),"startsAt must me in the future"),
    capacity: z.number().int().min(1).max(200)
})


const listSchema = z
  .object({
    q: z.string().trim().min(1).max(100).optional(),
    city: z.string().trim().min(1).max(80).optional(),
    minPrice: z.coerce.number().int().min(0).optional(),
    maxPrice: z.coerce.number().int().min(0).optional(),
    maxDuration: z.coerce.number().int().min(15).max(1440).optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
    sort: z.enum(["newest", "price_asc", "price_desc"]).default("newest"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  })
  .refine((v) => v.minPrice === undefined || v.maxPrice === undefined || v.minPrice <= v.maxPrice, {
    message: "minPrice must be <= maxPrice",
  });

async function getOwnedExperience(id: string, userId: string) {
  const experience = await prisma.experience.findUnique({ where: { id } });
  if (!experience) throw new AppError(404, "Experience not found", "NOT_FOUND");
  if (experience.hostId !== userId) {
    throw new AppError(403, "This is not your experience", "FORBIDDEN");
  }
  return experience;
}

// Create (host only)
experiencesRouter.post(
  "/",
  requireAuth,
  requireRole("HOST"),
  validateBody(createSchema),
  async (req, res) => {
    const data = req.body as z.infer<typeof createSchema>;
    const experience = await prisma.experience.create({
      data: { ...data, priceEurCents: toEurCents(data.priceCents, data.currency), hostId: req.user!.id },
    });
    res.status(201).json({ experience });
  }
);


// Public search: GET /experiences?q=food&city=Berlin&maxPrice=6000&sort=price_asc&page=1
experiencesRouter.get("/", async (req, res) => {
  const f = listSchema.parse(req.query);
  const now = new Date();

  const where: Prisma.ExperienceWhereInput = {
    ...(f.city && { city: f.city }),
    ...(f.maxDuration && { durationMinutes: { lte: f.maxDuration } }),
    ...((f.minPrice !== undefined || f.maxPrice !== undefined) && {
      // Price filters are in euro cents, so one filter works across currencies.
      priceEurCents: {
        ...(f.minPrice !== undefined && { gte: f.minPrice }),
        ...(f.maxPrice !== undefined && { lte: f.maxPrice }),
      },
    }),
    // Every word must appear somewhere, in any order: "berlin food" finds "Local Berlin Food Walk".
    ...(f.q && {
      AND: f.q.split(/\s+/).slice(0, 8).map((word) => ({
        OR: [
          { title: { contains: word, mode: "insensitive" as const } },
          { description: { contains: word, mode: "insensitive" as const } },
          { city: { contains: word, mode: "insensitive" as const } },
        ],
      })),
    }),
    slots: {
      some: { startsAt: { gte: f.from ?? now, ...(f.to && { lte: f.to }) } },
    },
  };

  const orderBy: Prisma.ExperienceOrderByWithRelationInput[] =
    f.sort === "price_asc"
      ? [{ priceEurCents: "asc" }, { id: "asc" }] // compare like with like, whatever the currency
      : f.sort === "price_desc"
        ? [{ priceEurCents: "desc" }, { id: "asc" }]
        : [{ createdAt: "desc" }, { id: "asc" }];

  const [total, items] = await prisma.$transaction([
    prisma.experience.count({ where }),
    prisma.experience.findMany({
      where,
      orderBy,
      skip: (f.page - 1) * f.limit,
      take: f.limit,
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
          where: { startsAt: { gte: now } },
          orderBy: { startsAt: "asc" },
          take: 1,
          select: { startsAt: true },
        },
      },
    }),
  ]);

  res.json({
    items,
    page: f.page,
    limit: f.limit,
    total,
    totalPages: Math.ceil(total / f.limit),
  });
});


// cities that have something bookable 
experiencesRouter.get("/cities", async (_req,res)=>{
  // One grouped query gives every city and how many experiences it has.
  const rows = await prisma.experience.groupBy({
    by: ["city"],
    where: { slots: { some: { startsAt: { gte: new Date() } } } },
    _count: { _all: true },
    orderBy: { city: "asc" },
  });
  res.json({
    cities: rows.map((r) => r.city),
    counts: rows.map((r) => ({ city: r.city, count: r._count._all })),
  });
})


// Host dashboard: my experiences with upcoming slots and seat counts.
// Must be defined before "/:id".
experiencesRouter.get("/mine", requireAuth, requireRole("HOST"), async (req, res) => {
  const now = new Date();

  const experiences = await prisma.experience.findMany({
    where: { hostId: req.user!.id },
    orderBy: { createdAt: "desc" },
    include: {
      slots: {
        where: { startsAt: { gte: now } },
        orderBy: { startsAt: "asc" },
        select: { id: true, startsAt: true, capacity: true },
      },
    },
  });

  const slotIds = experiences.flatMap((e) => e.slots.map((s) => s.id));
  const taken = await seatsTakenBySlot(slotIds, now);

  res.json({
    experiences: experiences.map((e) => ({
      ...e,
      slots: e.slots.map((s) => {
        const seatsTaken = taken.get(s.id) ?? 0;
        return { ...s, seatsTaken, seatsLeft: Math.max(0, s.capacity - seatsTaken) };
      }),
    })),
  });
});


// Public detail with upcoming slots and seats left per slot
experiencesRouter.get("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const now = new Date();

  const experience = await prisma.experience.findUnique({
    where: { id },
    include: {
      host: { select: { id: true, name: true } },
      slots: { where: { startsAt: { gte: now } }, orderBy: { startsAt: "asc" } },
    },
  });
  if (!experience) throw new AppError(404, "Experience not found", "NOT_FOUND");

  const taken = await seatsTakenBySlot(experience.slots.map((s) => s.id), now);
  const slots = experience.slots.map((s) => ({
    ...s,
    seatsLeft: Math.max(0, s.capacity - (taken.get(s.id) ?? 0)),
  }));

  res.json({ experience: { ...experience, slots } });
});

// Update (owner only)
experiencesRouter.patch(
  "/:id",
  requireAuth,
  requireRole("HOST"),
  validateBody(updateSchema),
  async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const current = await getOwnedExperience(id, req.user!.id);
    const changes = req.body as z.infer<typeof updateSchema>;
    // Keep the sorting price in step when the price or the currency changes.
    const priceCents = changes.priceCents ?? current.priceCents;
    const currency = changes.currency ?? currencySchema.parse(current.currency);
    const experience = await prisma.experience.update({
      where: { id },
      data: { ...changes, priceEurCents: toEurCents(priceCents, currency) },
    });
    res.json({ experience });
  }
);

// Delete (owner only, blocked if anyone has booked)
experiencesRouter.delete("/:id", requireAuth, requireRole("HOST"), async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const experience = await getOwnedExperience(id, req.user!.id);

  const bookings = await prisma.booking.count({ where: { slot: { experienceId: id } } });
  if (bookings > 0) {
    throw new AppError(409, "Cannot delete an experience that has bookings", "HAS_BOOKINGS");
  }

  await prisma.$transaction([
    prisma.slot.deleteMany({ where: { experienceId: id } }),
    prisma.experience.delete({ where: { id } }),
  ]);
  await Promise.all([experience.imageKey, ...experience.galleryKeys].map(removeImage));
  res.status(204).end();
});

// Set or replace the photo (owner only). The request body is the image file itself.
// The login check comes before the parser, so strangers cannot make us read big files.
experiencesRouter.put(
  "/:id/image",
  requireAuth,
  requireRole("HOST"),
  express.raw({ type: "image/*", limit: "8mb" }),
  async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const experience = await getOwnedExperience(id, req.user!.id);
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      throw new AppError(400, "Use a JPG, PNG or WebP photo", "INVALID_IMAGE");
    }
    const imageKey = await setExperienceImage(experience, req.body);
    res.json({ imageKey });
  }
);

// Remove the photo (owner only)
experiencesRouter.delete("/:id/image", requireAuth, requireRole("HOST"), async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const experience = await getOwnedExperience(id, req.user!.id);
  await clearExperienceImage(experience);
  res.status(204).end();
});

// Add one more photo (owner only), at most MAX_GALLERY
experiencesRouter.post(
  "/:id/photos",
  requireAuth,
  requireRole("HOST"),
  express.raw({ type: "image/*", limit: "8mb" }),
  async (req, res) => {
    const id = idSchema.parse(req.params.id);
    await getOwnedExperience(id, req.user!.id);
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      throw new AppError(400, "Use a JPG, PNG or WebP photo", "INVALID_IMAGE");
    }
    const key = await addGalleryImage(id, req.body);
    res.status(201).json({ key });
  }
);

experiencesRouter.delete("/:id/photos/:key", requireAuth, requireRole("HOST"), async (req, res) => {
  const id = idSchema.parse(req.params.id);
  await getOwnedExperience(id, req.user!.id);
  await removeGalleryImage(id, z.string().parse(req.params.key));
  res.status(204).end();
});

// Add a slot (owner only)
experiencesRouter.post(
  "/:id/slots",
  requireAuth,
  requireRole("HOST"),
  validateBody(slotSchema),
  async (req, res) => {
    const id = idSchema.parse(req.params.id);
    await getOwnedExperience(id, req.user!.id);
    const { startsAt, capacity } = req.body as z.infer<typeof slotSchema>;
    const slot = await prisma.slot.create({ data: { experienceId: id, startsAt, capacity } });
    res.status(201).json({ slot });
  }
);

// Delete a slot (owner only, blocked if booked)
experiencesRouter.delete(
  "/:id/slots/:slotId",
  requireAuth,
  requireRole("HOST"),
  async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const slotId = idSchema.parse(req.params.slotId);
    await getOwnedExperience(id, req.user!.id);

    const slot = await prisma.slot.findFirst({ where: { id: slotId, experienceId: id } });
    if (!slot) throw new AppError(404, "Slot not found", "NOT_FOUND");

    const bookings = await prisma.booking.count({ where: { slotId } });
    if (bookings > 0) {
      throw new AppError(409, "Cannot delete a slot that has bookings", "HAS_BOOKINGS");
    }

    await prisma.slot.delete({ where: { id: slotId } });
    res.status(204).end();
  }
);