// writing zod schemas
import z from "zod";
import { toCents } from "./format";
export const loginSchema = z.object({
  email: z.email("Enter a Valid Email"),
  password: z.string().min(1, "Password is Required"),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is Required")
    .max(80, "Max 80 characters"),
  email: z.email("Enter a valid Email"),
  password: z
    .string()
    .min(8, "At least 8 characters are required")
    .max(72, "Max 72 characters"),
  role: z.enum(["CUSTOMER", "HOST"]),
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
