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
    UPLOAD_DIR: z.string().min(1).default("uploads"), // folder for uploaded photos, without S3
    // With a bucket, photos go to S3 or Cloudflare R2 instead of the disk. Free hosts wipe their
    // disk on every restart, so production needs this.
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
  .refine((e) => !e.S3_BUCKET || Boolean(e.S3_ACCESS_KEY_ID && e.S3_SECRET_ACCESS_KEY), {
    message: "S3_BUCKET needs S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY",
  });

export const env = schema.parse(process.env);