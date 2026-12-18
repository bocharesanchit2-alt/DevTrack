import { Router } from "express";

import {
  getCsrf,
  register,
  login,
  getMe,
  logout,
} from "../controllers/auth.controller.js";

import { validateRequest } from "../middleware/validateRequest.js";

import {
  registerLimiter,
  loginLimiter,
} from "../middleware/rateLimiter.js";

import {
  registerSchema,
  loginSchema,
} from "../validators/auth.schemas.js";

import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// CSRF token
router.get("/csrf", getCsrf);

// User registration
router.post(
  "/register",
  registerLimiter,
  validateRequest(registerSchema),
  register
);

// User login
router.post(
  "/login",
  loginLimiter,
  validateRequest(loginSchema),
  login
);

// Current authenticated user
router.get("/me", requireAuth, getMe);

// User logout
router.post("/logout", requireAuth, logout);

export default router;