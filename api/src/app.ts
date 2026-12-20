import express from "express";
import { prisma } from "./lib/prisma";
import { authRouter } from "./routes/auth";
import { notFound, errorHandler } from "./middleware/error";
import cookieParser from "cookie-parser";
import { experiencesRouter } from "./routes/experiences";
import { bookingsRouter } from "./routes/bookings";
import { bookmarksRouter } from "./routes/bookmarks";
import { imagesRouter } from "./routes/images";
import { webhooksRouter } from "./routes/webhooks";

export const app = express();

// Before express.json(): webhooks need the raw body to check the signature.
app.use("/webhooks", webhooksRouter);
app.use(express.json());
app.use(cookieParser());

app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", db: "up" });
  } catch {
    res.status(503).json({ status: "error", db: "down" });
  }
});


app.use("/auth", authRouter);
app.use("/experiences", experiencesRouter);
app.use("/bookings", bookingsRouter); 
app.use("/bookmarks", bookmarksRouter);
app.use("/images", imagesRouter);

app.use(notFound);
app.use(errorHandler);