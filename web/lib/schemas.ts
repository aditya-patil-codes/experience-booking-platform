// writing zod schemas
import z from "zod";
import { toCents } from "./format";
// Each message says how to fix the problem, not only what is wrong.
export const loginSchema = z.object({
  email: z.email("Enter your email, like name@example.com"),
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name, so hosts know who is coming")
    .max(80, "Use 80 characters or fewer"),
  email: z.email("Enter your email, like name@example.com"),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(72, "Use 72 characters or fewer"),
  role: z.enum(["CUSTOMER", "HOST"], "Choose how you want to use Wonderly"),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;

export const CURRENCIES = ["EUR", "USD", "INR", "GBP"] as const;

export const experienceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "At least 3 characters")
    .max(120, "Max 120 characters"),
  description: z
    .string()
    .trim()
    .min(10, "At least 10 characters")
    .max(5000, "Max 5000 characters"),
  city: z
    .string()
    .trim()
    .min(2, "At least 2 characters")
    .max(80, "Max 80 characters"),
  price: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a price like 45 or 45.50")
    .refine((v) => toCents(v) <= 1_000_000, "Max 10,000"),
  currency: z.enum(CURRENCIES),
  durationMinutes: z
    .number({ error: "Enter a duration in minutes" })
    .int("Whole minutes only")
    .min(15, "At least 15 minutes")
    .max(1440, "Max 24 hours"),
});

export type ExperienceFormValues = z.infer<typeof experienceSchema>;

export const slotFormSchema = z.object({
  startsAt: z
    .string()
    .min(1, "Pick a date and time")
    .refine(
      (v) => new Date(v).getTime() > Date.now(),
      "Pick a time in the future",
    ),
  capacity: z
    .number({ error: "Enter the number of seats" })
    .int("Whole seats only")
    .min(1, "At least 1 seat")
    .max(200, "Max 200 seats"),
});

export type SlotFormValues = z.infer<typeof slotFormSchema>;

// The server calls the price "priceCents"; the form calls it "price".
export const EXPERIENCE_SERVER_FIELDS: Record<
  string,
  keyof ExperienceFormValues
> = {
  title: "title",
  description: "description",
  city: "city",
  priceCents: "price",
  currency: "currency",
  durationMinutes: "durationMinutes",
};
