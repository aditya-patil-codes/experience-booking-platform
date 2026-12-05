// writing zo schemas
import z from "zod";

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
