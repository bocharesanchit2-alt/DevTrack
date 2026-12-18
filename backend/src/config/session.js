import session from "express-session";
import MongoStore from "connect-mongo";
import mongoose from "mongoose";
import { env } from "./env.js";

export const SESSION_COOKIE_NAME = "devtrack.sid";

export const sessionCookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

export function createSessionMiddleware() {
  if (mongoose.connection.readyState !== 1) {
    throw new Error(
      "MongoDB must be connected before initializing sessions"
    );
  }

  const store = MongoStore.create({
    client: mongoose.connection.getClient(),
    dbName: "devtrack_db",
    collectionName: "sessions",
    ttl: Math.ceil(env.SESSION_MAX_AGE_MS / 1000),
    autoRemove: "native",
  });

  store.on("error", () => {
    console.error("Session store error");
  });

  return session({
    name: SESSION_COOKIE_NAME,
    secret: env.SESSION_SECRET,
    store,
    resave: false,
    saveUninitialized: false,
    rolling: false,

    cookie: {
      ...sessionCookieOptions,
      maxAge: env.SESSION_MAX_AGE_MS,
    },
  });
}