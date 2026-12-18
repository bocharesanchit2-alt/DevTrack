import {
  ISSUE_TYPE_CONFIG,
  ISSUE_STATUS_CONFIG,
  ISSUE_PRIORITY_CONFIG,
} from "../../utils/issueConfig";

import type {
  IssueType,
  IssueStatus,
  IssuePriority,
} from "../../types/issue";

interface IssueTypeBadgeProps {
  type: IssueType;
}

interface IssueStatusBadgeProps {
  status: IssueStatus;
}

interface IssuePriorityBadgeProps {
  priority: IssuePriority;
}

const baseStyles = `
  inline-flex shrink-0 items-center
  gap-1.5 whitespace-nowrap rounded-full
  px-2.5 py-1 text-xs font-medium
`;

// Issue type badge
export function IssueTypeBadge({
  type,
}: IssueTypeBadgeProps) {
  const config = ISSUE_TYPE_CONFIG[type];
  const Icon = config.icon;

  return (
    <span
      className={`${baseStyles} ${config.className}`}
    >
      <Icon
        size={14}
        aria-hidden="true"
      />

      {config.label}
    </span>
  );
}

// Issue status badge
export function IssueStatusBadge({
  status,
}: IssueStatusBadgeProps) {
  const config = ISSUE_STATUS_CONFIG[status];

  return (
    <span
      className={`${baseStyles} ${config.className}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full bg-current"
        aria-hidden="true"
      />

      {config.label}
    </span>
  );
}

// Issue priority badge
export function IssuePriorityBadge({
  priority,
}: IssuePriorityBadgeProps) {
  const config = ISSUE_PRIORITY_CONFIG[priority];

  return (
    <span
      className={`${baseStyles} ${config.className}`}
    >
      {config.label}
    </span>
  );
}