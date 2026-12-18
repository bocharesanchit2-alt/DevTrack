import { Router } from "express";

import {
  create,
  list,
  getById,
  update,
  remove,
  dashboardStats,
} from "../controllers/issue.controller.js";

import {
  createIssueSchema,
  updateIssueSchema,
  issueIdSchema,
  listIssuesSchema,
} from "../validators/issue.schemas.js";

import {
  validateIssueRequest,
} from "../middleware/validateIssueRequest.js";

import {
  requireAuth,
} from "../middleware/requireAuth.js";

const router = Router();

// All Issue APIs require authentication.

router.use(requireAuth);

router.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// Create issue

router.post(
  "/",
  validateIssueRequest({
    body: createIssueSchema,
  }),
  create
);

// List issues

router.get(
  "/",
  validateIssueRequest({
    query: listIssuesSchema,
  }),
  list
);

// Get single issue

router.get(
  "/:issueId",
  validateIssueRequest({
    params: issueIdSchema,
  }),
  getById
);

// Update issue

router.patch(
  "/:issueId",
  validateIssueRequest({
    params: issueIdSchema,
    body: updateIssueSchema,
  }),
  update
);

// Delete issue

router.delete(
  "/:issueId",
  validateIssueRequest({
    params: issueIdSchema,
  }),
  remove
);

// Dashboard routes

export const dashboardRouter = Router();

dashboardRouter.use(requireAuth);

dashboardRouter.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

dashboardRouter.get("/stats", dashboardStats);

export default router;