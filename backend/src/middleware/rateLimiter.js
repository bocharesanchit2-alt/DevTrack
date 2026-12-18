
import { rateLimit } from "express-rate-limit";

// Registration rate limiter
export const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  skipFailedRequests: false,
  message: {
    success: false,
    message:
      "Too many registration attempts. Please try again later."
  }
});

// Login rate limiter
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  skipFailedRequests: false,
  message: {
    success: false,
    message:
      "Too many login attempts. Please try again later."
  }
});
