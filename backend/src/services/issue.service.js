import mongoose from "mongoose";

import Issue, {
  ISSUE_STATUSES,
  ISSUE_PRIORITIES,
  ISSUE_TYPES,
} from "../models/Issue.js";

function createIssueError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function ownerId(userId) {
  return new mongoose.Types.ObjectId(userId);
}

function ownershipFilter(userId, issueId) {
  return {
    _id: issueId,
    userId: ownerId(userId),
  };
}

function toPublicIssue(issue) {
  return {
    id: issue._id.toString(),
    title: issue.title,
    description: issue.description,
    type: issue.type,
    status: issue.status,
    priority: issue.priority,
    dueDate: issue.dueDate,
    createdAt: issue.createdAt,
    updatedAt: issue.updatedAt,
  };
}

// CREATE ISSUE

export async function createIssue(userId, data) {
  const issue = await Issue.create({
    ...data,
    userId: ownerId(userId),
  });

  return toPublicIssue(issue);
}

// GET SINGLE ISSUE

export async function getIssueById(userId, issueId) {
  const issue = await Issue.findOne(
    ownershipFilter(userId, issueId)
  ).lean();

  if (!issue) {
    throw createIssueError(404, "Issue not found");
  }

  return toPublicIssue(issue);
}

// UPDATE ISSUE

export async function updateIssue(userId, issueId, data) {
  const issue = await Issue.findOneAndUpdate(
    ownershipFilter(userId, issueId),
    {
      $set: data,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).lean();

  if (!issue) {
    throw createIssueError(404, "Issue not found");
  }

  return toPublicIssue(issue);
}

// DELETE ISSUE

export async function deleteIssue(userId, issueId) {
  const issue = await Issue.findOneAndDelete(
    ownershipFilter(userId, issueId)
  );

  if (!issue) {
    throw createIssueError(404, "Issue not found");
  }

  return {
    id: issue._id.toString(),
  };
}

// BUILD USER-SCOPED FILTER

export function buildIssueFilter(userId, query) {
  const filter = {
    userId: ownerId(userId),
  };

  if (query.type) {
    filter.type = query.type;
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.priority) {
    filter.priority = query.priority;
  }

  if (query.q) {
    filter.$text = {
      $search: query.q,
    };
  }

  if (query.dueDateFrom || query.dueDateTo) {
    filter.dueDate = {};

    if (query.dueDateFrom) {
      filter.dueDate.$gte = query.dueDateFrom;
    }

    if (query.dueDateTo) {
      filter.dueDate.$lte = query.dueDateTo;
    }
  }

  return filter;
}

// GET ALL USER ISSUES

export async function listIssues(userId, query) {
  const {
    page = 1,
    limit = 20,
    sortBy = "updatedAt",
    order = "desc",
  } = query;

  const filter = buildIssueFilter(userId, query);

  const direction = order === "asc" ? 1 : -1;
  const skip = (page - 1) * limit;

  let issues;
  let total;

  // Priority sorting uses severity, not alphabetical order.

  if (sortBy === "priority") {
    const results = await Issue.aggregate([
      {
        $match: filter,
      },
      {
        $facet: {
          data: [
            {
              $addFields: {
                priorityRank: {
                  $indexOfArray: [
                    ISSUE_PRIORITIES,
                    "$priority",
                  ],
                },
              },
            },
            {
              $sort: {
                priorityRank: direction,
                _id: direction,
              },
            },
            {
              $skip: skip,
            },
            {
              $limit: limit,
            },
          ],
          count: [
            {
              $count: "total",
            },
          ],
        },
      },
    ]);

    issues = results[0]?.data || [];
    total = results[0]?.count[0]?.total || 0;

  } else {
    const allowedSortFields = [
      "createdAt",
      "updatedAt",
      "dueDate",
      "title",
    ];

    const sortField = allowedSortFields.includes(sortBy)
      ? sortBy
      : "updatedAt";

    [issues, total] = await Promise.all([
      Issue.find(filter)
        .sort({
          [sortField]: direction,
          _id: direction,
        })
        .skip(skip)
        .limit(limit)
        .lean(),

      Issue.countDocuments(filter),
    ]);
  }

  return {
    data: issues.map(toPublicIssue),

    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

// DASHBOARD STATISTICS

export async function getDashboardStats(userId) {
  const now = new Date();

  const dueSoonDate = new Date(
    now.getTime() + 7 * 24 * 60 * 60 * 1000
  );

  const [result] = await Issue.aggregate([
    {
      $match: {
        userId: ownerId(userId),
      },
    },

    {
      $facet: {
        total: [
          {
            $count: "count",
          },
        ],

        byStatus: [
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
            },
          },
        ],

        byPriority: [
          {
            $group: {
              _id: "$priority",
              count: { $sum: 1 },
            },
          },
        ],

        byType: [
          {
            $group: {
              _id: "$type",
              count: { $sum: 1 },
            },
          },
        ],

        overdue: [
          {
            $match: {
              status: { $ne: "done" },
              dueDate: {
                $type: "date",
                $lt: now,
              },
            },
          },
          {
            $count: "count",
          },
        ],

        dueSoon: [
          {
            $match: {
              status: { $ne: "done" },
              dueDate: {
                $gte: now,
                $lte: dueSoonDate,
              },
            },
          },
          {
            $count: "count",
          },
        ],

        recentIssues: [
          {
            $sort: {
              updatedAt: -1,
              _id: -1,
            },
          },
          {
            $limit: 5,
          },
        ],
      },
    },
  ]);

  function normalizeCounts(values, records = []) {
    const counts = Object.fromEntries(
      values.map((value) => [value, 0])
    );

    for (const record of records) {
      counts[record._id] = record.count;
    }

    return counts;
  }

  const total = result?.total[0]?.count || 0;

  const byStatus = normalizeCounts(
    ISSUE_STATUSES,
    result?.byStatus
  );

  const byPriority = normalizeCounts(
    ISSUE_PRIORITIES,
    result?.byPriority
  );

  const byType = normalizeCounts(
    ISSUE_TYPES,
    result?.byType
  );

  const completionRate =
    total === 0
      ? 0
      : Math.round((byStatus.done / total) * 100);

  return {
    total,
    byStatus,
    byPriority,
    byType,
    overdue: result?.overdue[0]?.count || 0,
    dueSoon: result?.dueSoon[0]?.count || 0,
    completionRate,
    recentIssues: (result?.recentIssues || []).map(
      toPublicIssue
    ),
  };
}