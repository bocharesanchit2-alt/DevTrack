import { z } from "zod";

import {
  ISSUE_TYPES,
  ISSUE_STATUSES,
  ISSUE_PRIORITIES,
} from "../models/Issue.js";

const titleSchema = z
  .string()
  .trim()
  .min(3, "Title must contain at least 3 characters")
  .max(150, "Title must not exceed 150 characters");

const descriptionSchema = z
  .string()
  .trim()
  .max(5000, "Description must not exceed 5000 characters");

const dateSchema = z
  .iso.datetime({ offset: true })
  .transform((value) => new Date(value));

const dueDateSchema = dateSchema.nullable();

export const createIssueSchema = z.strictObject({
  title: titleSchema,
  description: descriptionSchema.default(""),
  type: z.enum(ISSUE_TYPES).default("task"),
  status: z.enum(ISSUE_STATUSES).default("todo"),
  priority: z.enum(ISSUE_PRIORITIES).default("medium"),
  dueDate: dueDateSchema.default(null),
});

export const updateIssueSchema = z
  .strictObject({
    title: titleSchema.optional(),
    description: descriptionSchema.optional(),
    type: z.enum(ISSUE_TYPES).optional(),
    status: z.enum(ISSUE_STATUSES).optional(),
    priority: z.enum(ISSUE_PRIORITIES).optional(),
    dueDate: dueDateSchema.optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  );

export const issueIdSchema = z.strictObject({
  issueId: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, "Invalid issue ID"),
});

export const listIssuesSchema = z
  .strictObject({
    page: z.coerce
      .number()
      .int()
      .min(1)
      .max(10000)
      .default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(50)
      .default(20),

    q: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .optional(),

    type: z.enum(ISSUE_TYPES).optional(),

    status: z.enum(ISSUE_STATUSES).optional(),

    priority: z.enum(ISSUE_PRIORITIES).optional(),

    dueDateFrom: dateSchema.optional(),

    dueDateTo: dateSchema.optional(),

    sortBy: z
      .enum([
        "createdAt",
        "updatedAt",
        "dueDate",
        "title",
        "priority",
      ])
      .default("updatedAt"),

    order: z.enum(["asc", "desc"]).default("desc"),
  })
  .refine(
    (data) =>
      !data.dueDateFrom ||
      !data.dueDateTo ||
      data.dueDateFrom <= data.dueDateTo,
    {
      message: "Start date must not exceed end date",
      path: ["dueDateTo"],
    }
  );