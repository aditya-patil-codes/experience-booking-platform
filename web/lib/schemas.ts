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
    .min(3, "Use at least 3 characters")
    .max(120, "Use 120 characters or fewer"),
  description: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters, so people know what to expect")
    .max(5000, "Use 5000 characters or fewer"),
  city: z
    .string()
    .trim()
    .min(2, "Enter a city, like Berlin")
    .max(80, "Use 80 characters or fewer"),
  price: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a price like 45 or 45.50")
    .refine((v) => toCents(v) <= 1_000_000, "Choose a price of 10,000 or less"),
  currency: z.enum(CURRENCIES),
  durationMinutes: z
    .number({ error: "Enter the minutes, like 120" })
    .int("Use whole minutes, like 90")
    .min(15, "Use 15 minutes or more")
    .max(1440, "Use 1440 minutes (24 hours) or less"),
});

export type ExperienceFormValues = z.infer<typeof experienceSchema>;

export const slotFormSchema = z.object({
  startsAt: z
    .string()
    .min(1, "Choose a date and time")
    .refine(
      (v) => new Date(v).getTime() > Date.now(),
      "Choose a time in the future",
    ),
  capacity: z
    .number({ error: "Enter how many people can come" })
    .int("Use a whole number, like 8")
    .min(1, "Offer at least 1 seat")
    .max(200, "Offer 200 seats or fewer"),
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
