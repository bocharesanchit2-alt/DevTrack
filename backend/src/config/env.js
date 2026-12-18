import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(5000),

  CLIENT_URL: z.url().refine((value) => {
    const url = new URL(value);

    return (
      ["http:", "https:"].includes(url.protocol) &&
      value === url.origin
    );
  }, {
    message: "CLIENT_URL must be a valid HTTP origin",
  }),

  MONGODB_URI: z.string().min(1).refine(
    (value) =>
      value.startsWith("mongodb+srv://") ||
      value.startsWith("mongodb://"),
    {
      message: "Invalid MongoDB connection URI",
    }
  ),

  SESSION_SECRET: z.string().regex(
    /^[a-f0-9]{128}$/i,
    "Session secret must contain 128 hexadecimal characters"
  ),

  SESSION_MAX_AGE_MS: z.coerce
    .number()
    .int()
    .min(60000)
    .max(604800000)
    .default(86400000),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const invalidFields = [
    ...new Set(
      result.error.issues.map((issue) =>
        issue.path.join(".")
      )
    ),
  ];

  throw new Error(
    `Invalid environment configuration: ${invalidFields.join(", ")}`
  );
}

export const env = Object.freeze(result.data);