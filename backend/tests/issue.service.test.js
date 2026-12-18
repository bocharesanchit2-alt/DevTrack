import test from "node:test";
import assert from "node:assert/strict";

import Issue from "../src/models/Issue.js";

import {
  buildIssueFilter,
  getIssueById,
  updateIssue,
  deleteIssue,
  getDashboardStats,
} from "../src/services/issue.service.js";

const USER_ID = "507f1f77bcf86cd799439011";
const ISSUE_ID = "507f1f77bcf86cd799439012";

test("Every issue filter contains the owner ID", () => {
  const filter = buildIssueFilter(USER_ID, {});

  assert.equal(filter.userId.toString(), USER_ID);
});

test("Status filter is correctly constructed", () => {
  const filter = buildIssueFilter(USER_ID, {
    status: "todo",
  });

  assert.equal(filter.status, "todo");
});

test("Type filter is correctly constructed", () => {
  const filter = buildIssueFilter(USER_ID, {
    type: "bug",
  });

  assert.equal(filter.type, "bug");
});

test("Priority filter is correctly constructed", () => {
  const filter = buildIssueFilter(USER_ID, {
    priority: "critical",
  });

  assert.equal(filter.priority, "critical");
});

test("Full-text search filter is correct", () => {
  const filter = buildIssueFilter(USER_ID, {
    q: "authentication",
  });

  assert.equal(filter.$text.$search, "authentication");
});

test("Due date range is correctly constructed", () => {
  const from = new Date("2026-12-01T00:00:00Z");
  const to = new Date("2026-12-31T23:59:59Z");

  const filter = buildIssueFilter(USER_ID, {
    dueDateFrom: from,
    dueDateTo: to,
  });

  assert.equal(filter.dueDate.$gte, from);
  assert.equal(filter.dueDate.$lte, to);
});

test("Combined filters preserve ownership", () => {
  const filter = buildIssueFilter(USER_ID, {
    type: "bug",
    status: "todo",
    priority: "high",
    q: "login",
  });

  assert.equal(filter.userId.toString(), USER_ID);
  assert.equal(filter.type, "bug");
  assert.equal(filter.status, "todo");
  assert.equal(filter.priority, "high");
  assert.equal(filter.$text.$search, "login");
});

test("Issue retrieval uses ownership scope", async (t) => {
  t.mock.method(Issue, "findOne", (filter) => {
    assert.equal(filter._id, ISSUE_ID);
    assert.equal(filter.userId.toString(), USER_ID);

    return {
      lean: async () => null,
    };
  });

  await assert.rejects(
    getIssueById(USER_ID, ISSUE_ID),
    {
      status: 404,
      message: "Issue not found",
    }
  );
});

test("Issue update uses ownership scope", async (t) => {
  t.mock.method(
    Issue,
    "findOneAndUpdate",
    (filter, update, options) => {
      assert.equal(filter._id, ISSUE_ID);
      assert.equal(filter.userId.toString(), USER_ID);
      assert.equal(update.$set.status, "done");
      assert.equal(options.runValidators, true);

      return {
        lean: async () => null,
      };
    }
  );

  await assert.rejects(
    updateIssue(USER_ID, ISSUE_ID, {
      status: "done",
    }),
    {
      status: 404,
      message: "Issue not found",
    }
  );
});

test("Issue deletion uses ownership scope", async (t) => {
  t.mock.method(
    Issue,
    "findOneAndDelete",
    async (filter) => {
      assert.equal(filter._id, ISSUE_ID);
      assert.equal(filter.userId.toString(), USER_ID);

      return null;
    }
  );

  await assert.rejects(
    deleteIssue(USER_ID, ISSUE_ID),
    {
      status: 404,
      message: "Issue not found",
    }
  );
});

test("Dashboard aggregation starts with owner scope", async (t) => {
  t.mock.method(Issue, "aggregate", async (pipeline) => {
    assert.equal(
      pipeline[0].$match.userId.toString(),
      USER_ID
    );

    return [
      {
        total: [],
        byStatus: [],
        byPriority: [],
        byType: [],
        overdue: [],
        dueSoon: [],
        recentIssues: [],
      },
    ];
  });

  const stats = await getDashboardStats(USER_ID);

  assert.equal(stats.total, 0);
  assert.equal(stats.completionRate, 0);
  assert.equal(stats.byStatus.todo, 0);
  assert.equal(stats.byStatus.done, 0);
  assert.equal(stats.overdue, 0);
  assert.equal(stats.dueSoon, 0);
  assert.deepEqual(stats.recentIssues, []);
});