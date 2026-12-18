import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";
import { createSessionMiddleware } from "./config/session.js";
import { csrfProtection } from "./middleware/csrf.js";

import authRoutes from "./routes/auth.routes.js";

import issueRoutes, {
  dashboardRouter,
} from "./routes/issue.routes.js";

export function createApp() {
  const app = express();

  // Security middleware
  app.disable("x-powered-by");
  app.use(helmet());

  // Cross-origin configuration
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    })
  );

  // Request body parsing
  app.use(express.json({ limit: "100kb" }));

  app.use(
    express.urlencoded({
      extended: false,
      limit: "100kb",
    })
  );

  // Health check endpoint
  app.get("/api/v1/health", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "DevTrack API is running",
      timestamp: new Date().toISOString(),
    });
  });

  // MongoDB-backed session middleware
  app.use(createSessionMiddleware());

  // CSRF protection for API requests
  app.use("/api/v1", csrfProtection);

  // Authentication routes
  app.use("/api/v1/auth", authRoutes);

  // Issue management routes
  app.use("/api/v1/issues", issueRoutes);

  // Dashboard statistics routes
  app.use("/api/v1/dashboard", dashboardRouter);

  // Handle unknown routes
  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      message: "Route not found",
    });
  });

  // Global error handler
  app.use((err, _req, res, next) => {
    if (res.headersSent) {
      return next(err);
    }

    console.error("Request error:", err.name);

    const errorStatus = err.status || err.statusCode || 500;

    const status =
      Number.isInteger(errorStatus) &&
      errorStatus >= 400 &&
      errorStatus < 600
        ? errorStatus
        : 500;

    res.status(status).json({
      success: false,
      message:
        status === 400
          ? "Invalid request"
          : status === 413
            ? "Request body too large"
            : status >= 500
              ? "Internal server error"
              : "Request failed",
    });
  });

  return app;
}