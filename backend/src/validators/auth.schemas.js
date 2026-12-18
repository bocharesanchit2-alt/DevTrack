import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email is too long")
  .pipe(z.email("Enter a valid email address"));

const passwordByteLimit = (password) =>
  Buffer.byteLength(password, "utf8") <= 72;

export const registerSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(80, "Name must not exceed 80 characters"),

  email: emailSchema,

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .refine(passwordByteLimit, {
      message: "Password must not exceed 72 bytes",
    }),
});

export const loginSchema = z.strictObject({
  email: emailSchema,

  password: z
    .string()
    .min(1, "Password is required")
    .refine(passwordByteLimit, {
      message: "Password must not exceed 72 bytes",
    }),
});