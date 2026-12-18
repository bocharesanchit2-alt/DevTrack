import {
  Pencil,
  Trash2,
  CalendarDays,
  Clock3,
  ArrowLeftRight,
} from "lucide-react";

import {
  IssueTypeBadge,
  IssueStatusBadge,
  IssuePriorityBadge,
} from "./IssueBadges";

import type { Issue } from "../../types/issue";

interface IssueTableProps {
  issues: Issue[];
  onEdit?: (issue: Issue) => void;
  onDelete?: (issue: Issue) => void;
}

interface IssueCardProps {
  issue: Issue;
  onEdit?: (issue: Issue) => void;
  onDelete?: (issue: Issue) => void;
}

function formatDate(value: string | null): string {
  if (!value) return "Not set";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const headingStyles = `
  whitespace-nowrap px-5 py-4
  text-left text-xs font-semibold
  uppercase tracking-wide
  text-text-secondary
`;

// Responsive mobile and tablet issue card
function IssueCard({
  issue,
  onEdit,
  onDelete,
}: IssueCardProps) {
  return (
    <article
      className="
        flex min-w-0 flex-col
        rounded-2xl border border-border
        bg-white shadow-sm
        transition-shadow hover:shadow-md
      "
    >
      {/* Issue information */}
      <div className="flex-1 space-y-4 p-4 sm:p-5">

        {/* Title and type */}
        <div className="space-y-3">
          <IssueTypeBadge type={issue.type} />

          <h3
            className="
              whitespace-normal wrap-anywhere
              text-base font-semibold
              leading-relaxed text-text-primary
            "
          >
            {issue.title}
          </h3>

          <p
            className="
              whitespace-pre-wrap wrap-anywhere
              text-sm leading-relaxed
              text-text-secondary
            "
          >
            {issue.description ||
              "No description provided"}
          </p>
        </div>

        {/* Status and priority */}
        <div
          className="
            grid grid-cols-2 gap-3
            rounded-xl border border-border
            bg-surface p-3
          "
        >
          <div className="min-w-0 space-y-2">
            <p
              className="
                text-xs font-medium
                text-text-secondary
              "
            >
              Status
            </p>

            <IssueStatusBadge
              status={issue.status}
            />
          </div>

          <div className="min-w-0 space-y-2">
            <p
              className="
                text-xs font-medium
                text-text-secondary
              "
            >
              Priority
            </p>

            <IssuePriorityBadge
              priority={issue.priority}
            />
          </div>
        </div>

        {/* Date information */}
        <div className="space-y-3">

          {/* Due date */}
          <div className="flex items-start gap-3">
            <div
              className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-lg bg-accent
                text-primary
              "
            >
              <CalendarDays
                size={17}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-text-secondary">
                Due date
              </p>

              <p
                className="
                  mt-0.5 text-sm font-medium
                  text-text-primary
                "
              >
                {formatDate(issue.dueDate)}
              </p>
            </div>
          </div>

          {/* Last updated */}
          <div className="flex items-start gap-3">
            <div
              className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-lg bg-surface
                text-text-secondary
              "
            >
              <Clock3
                size={17}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-text-secondary">
                Last updated
              </p>

              <p
                className="
                  mt-0.5 text-sm font-medium
                  text-text-primary
                "
              >
                {formatDate(issue.updatedAt)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile action buttons */}
      <div
        className="
          grid grid-cols-2 gap-3
          border-t border-border
          p-4 sm:p-5
        "
      >
        <button
          type="button"
          disabled={!onEdit}
          aria-label={`Edit ${issue.title}`}
          onClick={() => onEdit?.(issue)}
          className="
            inline-flex min-h-11 min-w-0
            items-center justify-center gap-2
            rounded-lg border border-border
            px-3 py-2.5 text-sm font-medium
            text-primary transition-colors
            hover:border-primary
            hover:bg-accent
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          <Pencil
            size={16}
            className="shrink-0"
            aria-hidden="true"
          />

          Edit
        </button>

        <button
          type="button"
          disabled={!onDelete}
          aria-label={`Delete ${issue.title}`}
          onClick={() => onDelete?.(issue)}
          className="
            inline-flex min-h-11 min-w-0
            items-center justify-center gap-2
            rounded-lg border border-border
            px-3 py-2.5 text-sm font-medium
            text-danger transition-colors
            hover:border-red-200
            hover:bg-red-50
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >
          <Trash2
            size={16}
            className="shrink-0"
            aria-hidden="true"
          />

          Delete
        </button>
      </div>
    </article>
  );
}

// Main responsive issue management component
export default function IssueTable({
  issues,
  onEdit,
  onDelete,
}: IssueTableProps) {
  return (
    <>
      {/* Mobile and tablet card layout */}
      <div
        className="
          grid min-w-0 grid-cols-1
          gap-4 sm:grid-cols-2 lg:hidden
        "
        role="region"
        aria-label="Issue management cards"
      >
        {issues.map((issue) => (
          <IssueCard
            key={issue.id}
            issue={issue}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      {/* Desktop table layout */}
      <div
        className="
          hidden min-w-0 overflow-hidden
          rounded-2xl border border-border
          bg-white shadow-sm lg:block
        "
      >
        {/* Horizontal scrolling guidance */}
        <div
          className="
            flex items-center gap-2
            border-b border-border bg-surface
            px-4 py-3 text-xs
            text-text-secondary
          "
        >
          <ArrowLeftRight
            size={15}
            className="shrink-0"
            aria-hidden="true"
          />

          <span>
            Scroll horizontally if needed to view
            all issue details and actions.
          </span>
        </div>

        {/* Desktop table container */}
        <div
          className="
            w-full min-w-0 overflow-x-auto
            overscroll-x-contain
          "
          role="region"
          aria-label="Issue management table"
          tabIndex={0}
        >
          <table className="w-full min-w-5xl text-left">
            <caption className="sr-only">
              Development issues with their type,
              status, priority and due dates
            </caption>

            {/* Table headings */}
            <thead className="border-b border-border bg-surface">
              <tr>
                <th
                  scope="col"
                  className={headingStyles}
                >
                  Issue
                </th>

                <th
                  scope="col"
                  className={headingStyles}
                >
                  Type
                </th>

                <th
                  scope="col"
                  className={headingStyles}
                >
                  Status
                </th>

                <th
                  scope="col"
                  className={headingStyles}
                >
                  Priority
                </th>

                <th
                  scope="col"
                  className={headingStyles}
                >
                  Due Date
                </th>

                <th
                  scope="col"
                  className={headingStyles}
                >
                  Updated
                </th>

                <th
                  scope="col"
                  className={`${headingStyles} text-right`}
                >
                  Actions
                </th>
              </tr>
            </thead>

            {/* Table body */}
            <tbody className="divide-y divide-border">
              {issues.map((issue) => (
                <tr
                  key={issue.id}
                  className="
                    align-top transition-colors
                    hover:bg-surface
                  "
                >
                  {/* Complete issue information */}
                  <td
                    className="
                      w-full min-w-64 max-w-96
                      px-5 py-4
                    "
                  >
                    <p
                      className="
                        whitespace-normal
                        wrap-anywhere text-sm
                        font-semibold leading-relaxed
                        text-text-primary
                      "
                    >
                      {issue.title}
                    </p>

                    <p
                      className="
                        mt-2 whitespace-pre-wrap
                        wrap-anywhere text-xs
                        leading-relaxed
                        text-text-secondary
                      "
                    >
                      {issue.description ||
                        "No description provided"}
                    </p>
                  </td>

                  {/* Issue type */}
                  <td className="whitespace-nowrap px-5 py-4">
                    <IssueTypeBadge
                      type={issue.type}
                    />
                  </td>

                  {/* Issue status */}
                  <td className="whitespace-nowrap px-5 py-4">
                    <IssueStatusBadge
                      status={issue.status}
                    />
                  </td>

                  {/* Issue priority */}
                  <td className="whitespace-nowrap px-5 py-4">
                    <IssuePriorityBadge
                      priority={issue.priority}
                    />
                  </td>

                  {/* Due date */}
                  <td className="whitespace-nowrap px-5 py-4">
                    <div
                      className="
                        flex items-center gap-2
                        text-xs text-text-secondary
                      "
                    >
                      <CalendarDays
                        size={15}
                        className="shrink-0"
                        aria-hidden="true"
                      />

                      {formatDate(issue.dueDate)}
                    </div>
                  </td>

                  {/* Last updated date */}
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-text-secondary">
                    {formatDate(issue.updatedAt)}
                  </td>

                  {/* Desktop action buttons */}
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        title="Edit issue"
                        aria-label={`Edit ${issue.title}`}
                        disabled={!onEdit}
                        onClick={() => onEdit?.(issue)}
                        className="
                          flex h-11 w-11 shrink-0
                          items-center justify-center
                          rounded-lg text-text-secondary
                          transition-colors
                          hover:bg-accent
                          hover:text-primary
                          disabled:cursor-not-allowed
                          disabled:opacity-40
                        "
                      >
                        <Pencil
                          size={17}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        title="Delete issue"
                        aria-label={`Delete ${issue.title}`}
                        disabled={!onDelete}
                        onClick={() => onDelete?.(issue)}
                        className="
                          flex h-11 w-11 shrink-0
                          items-center justify-center
                          rounded-lg text-text-secondary
                          transition-colors
                          hover:bg-red-50
                          hover:text-danger
                          disabled:cursor-not-allowed
                          disabled:opacity-40
                        "
                      >
                        <Trash2
                          size={17}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}