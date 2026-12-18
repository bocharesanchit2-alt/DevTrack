
import {
  Bug,
  ClipboardList,
  Sparkles,
  ListChecks,
} from "lucide-react";

import type { CSSProperties } from "react";

import type {
  Issue,
  IssueType,
  IssueStatus,
  IssuePriority,
} from "../../types/issue";

interface RecentIssuesProps {
  issues: Issue[];
}

const typeConfig = {
  bug: {
    label: "Bug",
    icon: Bug,
  },
  task: {
    label: "Task",
    icon: ClipboardList,
  },
  feature: {
    label: "Feature",
    icon: Sparkles,
  },
} satisfies Record<
  IssueType,
  { label: string; icon: typeof Bug }
>;

const statusLabels: Record<IssueStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  done: "Completed",
};

const priorityConfig: Record<
  IssuePriority,
  { label: string; className: string }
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

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function RecentIssues({
  issues,
}: RecentIssuesProps) {
  return (
    <section
      className="
        dashboard-chart-enter
        min-w-0 rounded-2xl border
        border-border bg-white p-5
        shadow-sm sm:p-6
      "
      style={
        {
          "--animation-delay": "350ms",
        } as CSSProperties
      }
    >
      {/* Section heading */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            Recent Issues
          </h2>

          <p className="mt-1 text-xs text-text-secondary">
            Your latest development activity
          </p>
        </div>

        <div
          className="
            flex h-10 w-10 shrink-0
            items-center justify-center
            rounded-xl bg-accent text-primary
          "
        >
          <ListChecks
            size={21}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Empty state */}
      {issues.length === 0 ? (
        <div
          className="
            dashboard-fade-in
            flex flex-col items-center
            px-4 py-12 text-center
          "
        >
          <div
            className="
              flex h-16 w-16 items-center
              justify-center rounded-2xl
              bg-accent text-primary
            "
          >
            <ClipboardList
              size={30}
              aria-hidden="true"
            />
          </div>

          <h3 className="mt-5 text-base font-semibold text-text-primary">
            No issues yet
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
            Your recently created and updated
            issues will appear here.
          </p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-border">
          {issues.slice(0, 5).map((issue, index) => {
            const type = typeConfig[issue.type];
            const Icon = type.icon;

            const priority =
              priorityConfig[issue.priority];

            return (
              <li
                key={issue.id}
                className="
                  dashboard-issue-enter
                  dashboard-recent-item
                  flex min-w-0 items-center
                  gap-3 rounded-lg
                  px-2 py-4 sm:gap-4 sm:px-3
                "
                style={
                  {
                    "--animation-delay":
                      `${400 + index * 80}ms`,
                  } as CSSProperties
                }
              >
                {/* Issue icon */}
                <div
                  className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-xl bg-accent
                    text-primary
                  "
                >
                  <Icon
                    size={20}
                    aria-hidden="true"
                  />
                </div>

                {/* Issue information */}
                <div className="min-w-0 flex-1">
                  <h3
                    title={issue.title}
                    className="truncate text-sm font-semibold text-text-primary"
                  >
                    {issue.title}
                  </h3>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-secondary">
                    <span>{type.label}</span>

                    <span aria-hidden="true">
                      ·
                    </span>

                    <span>
                      {statusLabels[issue.status]}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-text-secondary">
                    Updated{" "}
                    {formatDate(issue.updatedAt)}
                  </p>
                </div>

                {/* Priority indicator */}
                <span
                  className={`
                    shrink-0 rounded-full
                    px-3 py-1 text-xs
                    font-medium
                    ${priority.className}
                  `}
                >
                  {priority.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
