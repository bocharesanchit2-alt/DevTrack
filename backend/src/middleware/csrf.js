import {
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

import { env } from "../config/env.js";

const SAFE_METHODS = new Set([
  "GET",
  "HEAD",
  "OPTIONS",
]);

export function generateCsrfToken(req) {
  if (!req.session) {
    throw new Error("Session middleware is required");
  }

  const token = randomBytes(32).toString("hex");

  req.session.csrfToken = token;

  return token;
}

export function getCsrfToken(req) {
  if (!req.session) {
    throw new Error("Session middleware is required");
  }

  return req.session.csrfToken || generateCsrfToken(req);
}

export function csrfProtection(req, res, next) {
  // Read-only requests do not require a CSRF token
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  // Reject requests from unexpected browser origins
  const origin = req.get("origin");

  if (origin && origin !== env.CLIENT_URL) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed",
    });
  }

  const sessionToken = req.session?.csrfToken;
  const requestToken = req.get("x-csrf-token");

  const tokenPattern = /^[a-f0-9]{64}$/;

  if (
    typeof sessionToken !== "string" ||
    typeof requestToken !== "string" ||
    !tokenPattern.test(sessionToken) ||
    !tokenPattern.test(requestToken)
  ) {
    return res.status(403).json({
      success: false,
      message: "Invalid or missing CSRF token",
    });
  }

  const expected = Buffer.from(sessionToken, "hex");
  const received = Buffer.from(requestToken, "hex");

  if (!timingSafeEqual(expected, received)) {
    return res.status(403).json({
      success: false,
      message: "Invalid or missing CSRF token",
    });
  }

  next();
}