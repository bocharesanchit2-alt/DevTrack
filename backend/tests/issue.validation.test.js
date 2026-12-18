import test from "node:test";
import assert from "node:assert/strict";

import {
  createIssueSchema,
  updateIssueSchema,
  issueIdSchema,
  listIssuesSchema,
} from "../src/validators/issue.schemas.js";

test("Valid issue is accepted", () => {
  const result = createIssueSchema.safeParse({
    title: "Fix authentication bug",
  });

  assert.equal(result.success, true);
});

test("Issue defaults are correctly applied", () => {
  const issue = createIssueSchema.parse({
    title: "Fix authentication bug",
  });

  assert.equal(issue.type, "task");
  assert.equal(issue.status, "todo");
  assert.equal(issue.priority, "medium");
  assert.equal(issue.description, "");
  assert.equal(issue.dueDate, null);
});

test("Issue title is trimmed", () => {
  const issue = createIssueSchema.parse({
    title: "  Fix login bug  ",
  });

  assert.equal(issue.title, "Fix login bug");
});

test("Short title is rejected", () => {
  assert.equal(
    createIssueSchema.safeParse({
      title: "AB",
    }).success,
    false
  );
});

test("Excessively long title is rejected", () => {
  assert.equal(
    createIssueSchema.safeParse({
      title: "A".repeat(151),
    }).success,
    false
  );
});

test("Excessively long description is rejected", () => {
  assert.equal(
    createIssueSchema.safeParse({
      title: "Valid issue title",
      description: "A".repeat(5001),
    }).success,
    false
  );
});

test("Invalid issue type is rejected", () => {
  assert.equal(
    createIssueSchema.safeParse({
      title: "Valid issue title",
      type: "unknown",
    }).success,
    false
  );
});

test("Invalid issue status is rejected", () => {
  assert.equal(
    createIssueSchema.safeParse({
      title: "Valid issue title",
      status: "unknown",
    }).success,
    false
  );
});

test("Invalid priority is rejected", () => {
  assert.equal(
    createIssueSchema.safeParse({
      title: "Valid issue title",
      priority: "urgent",
    }).success,
    false
  );
});

test("Client-controlled ownership is rejected", () => {
  assert.equal(
    createIssueSchema.safeParse({
      title: "Valid issue title",
      userId: "507f1f77bcf86cd799439011",
    }).success,
    false
  );
});

test("Valid due date is converted to Date", () => {
  const issue = createIssueSchema.parse({
    title: "Valid issue title",
    dueDate: "2026-12-31T12:00:00Z",
  });

  assert.ok(issue.dueDate instanceof Date);
});

test("Invalid due date is rejected", () => {
  assert.equal(
    createIssueSchema.safeParse({
      title: "Valid issue title",
      dueDate: "invalid-date",
    }).success,
    false
  );
});

test("Valid partial update is accepted", () => {
  assert.equal(
    updateIssueSchema.safeParse({
      status: "done",
    }).success,
    true
  );
});

test("Empty update is rejected", () => {
  assert.equal(
    updateIssueSchema.safeParse({}).success,
    false
  );
});

test("Owner modification is rejected", () => {
  assert.equal(
    updateIssueSchema.safeParse({
      userId: "507f1f77bcf86cd799439011",
    }).success,
    false
  );
});

test("Valid ObjectId is accepted", () => {
  assert.equal(
    issueIdSchema.safeParse({
      issueId: "507f1f77bcf86cd799439011",
    }).success,
    true
  );
});

test("Malformed ObjectId is rejected", () => {
  assert.equal(
    issueIdSchema.safeParse({
      issueId: "invalid",
    }).success,
    false
  );
});

test("Pagination defaults are correct", () => {
  const query = listIssuesSchema.parse({});

  assert.equal(query.page, 1);
  assert.equal(query.limit, 20);
  assert.equal(query.sortBy, "updatedAt");
  assert.equal(query.order, "desc");
});

test("Excessive pagination limit is rejected", () => {
  assert.equal(
    listIssuesSchema.safeParse({
      limit: "51",
    }).success,
    false
  );
});

test("Invalid page number is rejected", () => {
  assert.equal(
    listIssuesSchema.safeParse({
      page: "0",
    }).success,
    false
  );
});

test("Unapproved sort field is rejected", () => {
  assert.equal(
    listIssuesSchema.safeParse({
      sortBy: "passwordHash",
    }).success,
    false
  );
});

test("Invalid sorting direction is rejected", () => {
  assert.equal(
    listIssuesSchema.safeParse({
      order: "invalid",
    }).success,
    false
  );
});

test("Excessive search length is rejected", () => {
  assert.equal(
    listIssuesSchema.safeParse({
      q: "A".repeat(101),
    }).success,
    false
  );
});

test("Reversed due date range is rejected", () => {
  assert.equal(
    listIssuesSchema.safeParse({
      dueDateFrom: "2026-12-31T12:00:00Z",
      dueDateTo: "2026-12-01T12:00:00Z",
    }).success,
    false
  );
});

test("Unknown query parameters are rejected", () => {
  assert.equal(
    listIssuesSchema.safeParse({
      userId: "507f1f77bcf86cd799439011",
    }).success,
    false
  );
});