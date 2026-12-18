import {
  Bug,
  ClipboardList,
  Sparkles,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import type {
  IssueType,
  IssueStatus,
  IssuePriority,
} from "../types/issue";

interface TypeConfig {
  label: string;
  icon: LucideIcon;
  className: string;
}

interface BadgeConfig {
  label: string;
  className: string;
}

export const ISSUE_TYPE_CONFIG: Record<
  IssueType,
  TypeConfig
> = {
  bug: {
    label: "Bug",
    icon: Bug,
    className: "bg-red-50 text-danger",
  },

  task: {
    label: "Task",
    icon: ClipboardList,
    className: "bg-accent text-primary",
  },

  feature: {
    label: "Feature",
    icon: Sparkles,
    className: "bg-purple-50 text-purple-700",
  },
};

export const ISSUE_STATUS_CONFIG: Record<
  IssueStatus,
  BadgeConfig
> = {
  todo: {
    label: "To Do",
    className: "bg-stone-100 text-stone-600",
  },

  in_progress: {
    label: "In Progress",
    className: "bg-blue-50 text-info",
  },

  done: {
    label: "Completed",
    className: "bg-green-50 text-success",
  },
};

export const ISSUE_PRIORITY_CONFIG: Record<
  IssuePriority,
  BadgeConfig
> = {
  low: {
    label: "Low",
    className: "bg-green-50 text-success",
  },

  medium: {
    label: "Medium",
    className: "bg-amber-50 text-warning",
  },

  high: {
    label: "High",
    className: "bg-orange-50 text-primary",
  },

  critical: {
    label: "Critical",
    className: "bg-red-50 text-danger",
  },
};