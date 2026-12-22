import "dotenv/config";
import { z } from "zod";

const schema = z
  .object({
    DATABASE_URL: z.string().min(1),
    JWT_SECRET: z.string().min(32),
    PORT: z.coerce.number().default(3000),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    // Where uploaded photos go. Free hosts wipe their disk on every restart, so production uses
    // "database" (no extra service) or "s3" (Amazon S3 or Cloudflare R2, better for many photos).
    IMAGE_STORAGE: z.enum(["local", "database", "s3"]).default("local"),
    UPLOAD_DIR: z.string().min(1).default("uploads"), // folder for "local"
    S3_BUCKET: z.string().min(1).optional(),
    S3_ENDPOINT: z.url().optional(), // only for R2 and other S3 compatible services
    S3_REGION: z.string().min(1).default("auto"),
    S3_ACCESS_KEY_ID: z.string().min(1).optional(),
    S3_SECRET_ACCESS_KEY: z.string().min(1).optional(),
    RAZORPAY_KEY_ID: z.string().min(1).optional(),
    RAZORPAY_KEY_SECRET: z.string().min(1).optional(),
    RAZORPAY_WEBHOOK_SECRET: z.string().min(1).optional(),
  })
  .refine(
    (e) =>
      e.NODE_ENV === "test" ||
      Boolean(
        e.RAZORPAY_KEY_ID && e.RAZORPAY_KEY_SECRET && e.RAZORPAY_WEBHOOK_SECRET,
      ),
    {
      message:
        "RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET are required outside tests",
    },
  )
  .refine(
    (e) => e.IMAGE_STORAGE !== "s3" || Boolean(e.S3_BUCKET && e.S3_ACCESS_KEY_ID && e.S3_SECRET_ACCESS_KEY),
    { message: "IMAGE_STORAGE=s3 needs S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY" },
  );

export const env = schema.parse(process.env);