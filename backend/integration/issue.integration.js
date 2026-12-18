import "dotenv/config";

import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";

import User from "../src/models/User.js";
import Issue from "../src/models/Issue.js";

import {
  connectDB,
  disconnectDB,
} from "../src/config/db.js";

const BASE_URL = "http://localhost:5000/api/v1";
const ORIGIN = "http://localhost:5173";
const PASSWORD = "DevTrackTest@123";

const testId = randomUUID();

const emailA = `issue.a.${testId}@example.com`;
const emailB = `issue.b.${testId}@example.com`;

let passed = 0;

function check(condition, message) {
  assert.ok(condition, message);
  passed++;
  console.log(`PASS: ${message}`);
}

async function request(
  path,
  method = "GET",
  session = {},
  body
) {
  const headers = {
    Origin: ORIGIN,
    "Content-Type": "application/json",
  };

  if (session.cookie) {
    headers.Cookie = session.cookie;
  }

  if (session.csrfToken) {
    headers["X-CSRF-Token"] = session.csrfToken;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body:
      body === undefined
        ? undefined
        : JSON.stringify(body),
  });

  const data = await response.json();

  return {
    status: response.status,
    data,
    cookie: response.headers
      .get("set-cookie")
      ?.split(";")[0],
  };
}

async function createAccount(name, email) {
  const csrf = await request("/auth/csrf");

  check(csrf.status === 200, `${name}: CSRF initialized`);

  const anonymousSession = {
    cookie: csrf.cookie,
    csrfToken: csrf.data.csrfToken,
  };

  const registration = await request(
    "/auth/register",
    "POST",
    anonymousSession,
    {
      name,
      email,
      password: PASSWORD,
    }
  );

  check(
    registration.status === 201,
    `${name}: Account registered`
  );

  const login = await request(
    "/auth/login",
    "POST",
    anonymousSession,
    {
      email,
      password: PASSWORD,
    }
  );

  check(
    login.status === 200,
    `${name}: Login successful`
  );

  return {
    cookie: login.cookie,
    csrfToken: login.data.csrfToken,
    userId: login.data.user.id,
  };
}

test(
  "DevTrack Issue Management Integration",
  { timeout: 180000 },
  async () => {
    let userA;
    let userB;

    try {
      await connectDB();

      // Ensure indexes exist before search tests.
      await Issue.init();

      const indexes = await Issue.collection.indexes();

      check(
        indexes.some(
          (index) =>
            index.key.userId === 1 &&
            index.key._fts === "text"
        ),
        "User-scoped text index exists"
      );

      // Authentication

      userA = await createAccount("Issue Test A", emailA);
      userB = await createAccount("Issue Test B", emailB);

      const unauthorized = await request("/issues");

      check(
        unauthorized.status === 401,
        "Unauthenticated access rejected"
      );

      const missingCsrf = await request(
        "/issues",
        "POST",
        { cookie: userA.cookie },
        { title: "Unauthorized mutation" }
      );

      check(
        missingCsrf.status === 403,
        "Missing CSRF token rejected"
      );

      // Create issues

      const first = await request(
        "/issues",
        "POST",
        userA,
        {
          title: "Fix authentication bug",
          description: "Resolve login validation error",
          type: "bug",
          priority: "critical",
          status: "todo",
          dueDate: new Date(
            Date.now() - 86400000
          ).toISOString(),
        }
      );

      check(first.status === 201, "First issue created");

      const issueId = first.data.data.id;

      const second = await request(
        "/issues",
        "POST",
        userA,
        {
          title: "Implement dashboard",
          type: "feature",
          priority: "high",
          status: "in_progress",
          dueDate: new Date(
            Date.now() + 172800000
          ).toISOString(),
        }
      );

      check(second.status === 201, "Second issue created");

      const third = await request(
        "/issues",
        "POST",
        userA,
        {
          title: "Write documentation",
          type: "task",
          priority: "low",
          status: "done",
        }
      );

      check(third.status === 201, "Third issue created");

      const otherIssue = await request(
        "/issues",
        "POST",
        userB,
        {
          title: "Private authentication task",
          priority: "medium",
        }
      );

      check(
        otherIssue.status === 201,
        "Second user's private issue created"
      );

      // Read

      const single = await request(
        `/issues/${issueId}`,
        "GET",
        userA
      );

      check(single.status === 200, "Owned issue retrieved");

      check(
        single.data.data.id === issueId,
        "Correct issue returned"
      );

      const all = await request("/issues", "GET", userA);

      check(all.status === 200, "Issue listing successful");

      check(
        all.data.pagination.total === 3,
        "Only owned issues listed"
      );

      // Ownership security

      const forbiddenRead = await request(
        `/issues/${issueId}`,
        "GET",
        userB
      );

      check(
        forbiddenRead.status === 404,
        "Cross-user read blocked"
      );

      const forbiddenUpdate = await request(
        `/issues/${issueId}`,
        "PATCH",
        userB,
        { status: "done" }
      );

      check(
        forbiddenUpdate.status === 404,
        "Cross-user update blocked"
      );

      const forbiddenDelete = await request(
        `/issues/${issueId}`,
        "DELETE",
        userB
      );

      check(
        forbiddenDelete.status === 404,
        "Cross-user delete blocked"
      );

      const forgedOwner = await request(
        "/issues",
        "POST",
        userA,
        {
          title: "Forged owner test",
          userId: userB.userId,
        }
      );

      check(
        forgedOwner.status === 400,
        "Client-controlled ownership rejected"
      );

      const invalidId = await request(
        "/issues/invalid-id",
        "GET",
        userA
      );

      check(
        invalidId.status === 400,
        "Malformed issue ID rejected"
      );

      // Search

      const search = await request(
        "/issues?q=authentication",
        "GET",
        userA
      );

      check(search.status === 200, "Search successful");

      check(
        search.data.pagination.total === 1,
        "Search results scoped to owner"
      );

      check(
        search.data.data[0].id === issueId,
        "Correct search result returned"
      );

      // Filtering

      const statusFilter = await request(
        "/issues?status=todo",
        "GET",
        userA
      );

      check(
        statusFilter.status === 200 &&
          statusFilter.data.pagination.total === 1,
        "Status filtering successful"
      );

      const typeFilter = await request(
        "/issues?type=bug",
        "GET",
        userA
      );

      check(
        typeFilter.status === 200 &&
          typeFilter.data.pagination.total === 1,
        "Type filtering successful"
      );

      const priorityFilter = await request(
        "/issues?priority=critical",
        "GET",
        userA
      );

      check(
        priorityFilter.status === 200 &&
          priorityFilter.data.pagination.total === 1,
        "Priority filtering successful"
      );

      // Sorting

      const sorted = await request(
        "/issues?sortBy=priority&order=desc",
        "GET",
        userA
      );

      check(
        sorted.status === 200,
        "Priority sorting successful"
      );

      check(
        sorted.data.data
          .map((issue) => issue.priority)
          .join(",") === "critical,high,low",
        "Priority severity order correct"
      );

      // Pagination

      const page = await request(
        "/issues?page=1&limit=2",
        "GET",
        userA
      );

      check(page.status === 200, "Pagination successful");

      check(
        page.data.data.length === 2,
        "Page size respected"
      );

      check(
        page.data.pagination.total === 3,
        "Pagination total correct"
      );

      check(
        page.data.pagination.pages === 2,
        "Total pages correct"
      );

      const nextPage = await request(
        "/issues?page=2&limit=2",
        "GET",
        userA
      );

      check(
        nextPage.status === 200 &&
          nextPage.data.data.length === 1,
        "Second page correct"
      );

      // Dashboard statistics

      const dashboard = await request(
        "/dashboard/stats",
        "GET",
        userA
      );

      check(
        dashboard.status === 200,
        "Dashboard API successful"
      );

      const stats = dashboard.data.data;

      check(stats.total === 3, "Dashboard total correct");

      check(stats.byStatus.todo === 1, "To-do count correct");

      check(
        stats.byStatus.in_progress === 1,
        "In-progress count correct"
      );

      check(stats.byStatus.done === 1, "Completed count correct");

      check(
        stats.byPriority.critical === 1,
        "Critical priority count correct"
      );

      check(stats.byType.bug === 1, "Bug count correct");

      check(stats.overdue === 1, "Overdue count correct");

      check(stats.dueSoon === 1, "Due-soon count correct");

      check(
        stats.completionRate === 33,
        "Completion rate correct"
      );

      check(
        stats.recentIssues.length === 3,
        "Recent issues correct"
      );

      // Update

      const updated = await request(
        `/issues/${issueId}`,
        "PATCH",
        userA,
        {
          status: "done",
          title: "Authentication bug resolved",
        }
      );

      check(updated.status === 200, "Issue updated");

      check(
        updated.data.data.status === "done",
        "Updated status persisted"
      );

      const updatedDashboard = await request(
        "/dashboard/stats",
        "GET",
        userA
      );

      check(
        updatedDashboard.status === 200 &&
          updatedDashboard.data.data.byStatus.done === 2,
        "Dashboard reflects updated status"
      );

      check(
        updatedDashboard.data.data.overdue === 0,
        "Completed issue excluded from overdue count"
      );

      // Delete

      const deleted = await request(
        `/issues/${issueId}`,
        "DELETE",
        userA
      );

      check(deleted.status === 200, "Issue deleted");

      const deletedRead = await request(
        `/issues/${issueId}`,
        "GET",
        userA
      );

      check(
        deletedRead.status === 404,
        "Deleted issue no longer accessible"
      );

      const finalList = await request(
        "/issues",
        "GET",
        userA
      );

      check(
        finalList.status === 200 &&
          finalList.data.pagination.total === 2,
        "Issue count updated after deletion"
      );

      const privateList = await request(
        "/issues",
        "GET",
        userB
      );

      check(
        privateList.status === 200 &&
          privateList.data.pagination.total === 1,
        "Second user's data remains isolated"
      );

      console.log("\n================================");
      console.log("DEVTRACK INTEGRATION RESULTS");
      console.log(`Total assertions passed: ${passed}`);
      console.log("================================");

    } finally {
      try {
        if (mongoose.connection.readyState === 1) {
          const users = await User.find({
            email: { $in: [emailA, emailB] },
          }).select("_id");

          const ids = users.map((user) => user._id);
          const stringIds = ids.map(String);

          if (ids.length > 0) {
            await Issue.deleteMany({
              userId: { $in: ids },
            });

            const sessions =
              mongoose.connection.collection("sessions");

            for await (const session of sessions.find({})) {
              try {
                const data =
                  typeof session.session === "string"
                    ? JSON.parse(session.session)
                    : session.session;

                if (stringIds.includes(data?.userId)) {
                  await sessions.deleteOne({
                    _id: session._id,
                  });
                }
              } catch (error) {
                if (!(error instanceof SyntaxError)) {
                  throw error;
                }
              }
            }

            await User.deleteMany({
              _id: { $in: ids },
              email: { $in: [emailA, emailB] },
            });
          }

          console.log("Temporary test records cleaned up");
        }
      } finally {
        await disconnectDB();
      }
    }
  }
);