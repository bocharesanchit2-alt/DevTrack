import mongoose from "mongoose";
import { z } from "zod";

const envSchema = z.object({
  MONGODB_URI: z
    .string()
    .min(1)
    .refine(
      (value) =>
        value.startsWith("mongodb+srv://") ||
        value.startsWith("mongodb://"),
      { message: "Invalid MongoDB connection URI" }
    ),
});

export async function connectDB() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error("MONGODB_URI is missing or invalid");
  }

  mongoose.connection.on("error", () => {
    console.error("MongoDB connection error");
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
  });

  await mongoose.connect(result.data.MONGODB_URI, {
    dbName: "devtrack_db",
    serverSelectionTimeoutMS: 10000,
  });

  console.log("MongoDB connected successfully");
  console.log("Database: devtrack_db");
}

export async function disconnectDB() {
  await mongoose.disconnect();
}