import mongoose from "mongoose";

export const ISSUE_TYPES = [
  "bug",
  "task",
  "feature",
];

export const ISSUE_STATUSES = [
  "todo",
  "in_progress",
  "done",
];

export const ISSUE_PRIORITIES = [
  "low",
  "medium",
  "high",
  "critical",
];

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Issue title is required"],
      trim: true,
      minlength: 3,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    type: {
      type: String,
      enum: ISSUE_TYPES,
      default: "task",
      required: true,
    },

    status: {
      type: String,
      enum: ISSUE_STATUSES,
      default: "todo",
      required: true,
    },

    priority: {
      type: String,
      enum: ISSUE_PRIORITIES,
      default: "medium",
      required: true,
    },

    dueDate: {
      type: Date,
      default: null,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Default user-specific listing
issueSchema.index({
  userId: 1,
  updatedAt: -1,
  _id: -1,
});

// Status-based filtering
issueSchema.index({
  userId: 1,
  status: 1,
  updatedAt: -1,
});

// Due date filtering
issueSchema.index({
  userId: 1,
  dueDate: 1,
});

// User-scoped full-text search
issueSchema.index({
  userId: 1,
  title: "text",
  description: "text",
});

const Issue = mongoose.model("Issue", issueSchema);

export default Issue;