
import { ChartBar } from "lucide-react";
import type { CSSProperties } from "react";

import type {
  DashboardStats,
} from "../../types/issue";

interface IssueStatusChartProps {
  stats: DashboardStats;
}

export default function IssueStatusChart({
  stats,
}: IssueStatusChartProps) {
  const statuses = [
    {
      label: "To Do",
      value: stats.byStatus.todo,
      color: "bg-stone-400",
    },
    {
      label: "In Progress",
      value: stats.byStatus.in_progress,
      color: "bg-info",
    },
    {
      label: "Completed",
      value: stats.byStatus.done,
      color: "bg-success",
    },
  ];

  function getPercentage(value: number): number {
    if (stats.total === 0) return 0;

    return Math.min(
      100,
      Math.max(
        0,
        Math.round((value / stats.total) * 100)
      )
    );
  }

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
          "--animation-delay": "200ms",
        } as CSSProperties
      }
    >
      {/* Chart heading */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            Issue Status
          </h2>

          <p className="mt-1 text-xs text-text-secondary">
            Track your workflow progress
          </p>
        </div>

        <div
          className="
            flex h-10 w-10 shrink-0
            items-center justify-center
            rounded-xl bg-accent text-primary
          "
        >
          <ChartBar
            size={21}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Animated status progress bars */}
      <div className="mt-8 space-y-6">
        {statuses.map((status, index) => {
          const percentage = getPercentage(
            status.value
          );

          return (
            <div key={status.label}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-text-primary">
                  {status.label}
                </span>

                <span className="text-sm tabular-nums text-text-secondary">
                  {status.value.toLocaleString()}
                  {" "}({percentage}%)
                </span>
              </div>

              <div
                role="progressbar"
                aria-label={status.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percentage}
                className="
                  h-2.5 overflow-hidden
                  rounded-full bg-stone-100
                "
              >
                <div
                  className={`
                    dashboard-progress-bar
                    h-full rounded-full
                    ${status.color}
                  `}
                  style={
                    {
                      width: `${percentage}%`,
                      "--animation-delay":
                        `${350 + index * 120}ms`,
                    } as CSSProperties
                  }
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {stats.total === 0 && (
        <p className="mt-6 text-center text-xs text-text-secondary">
          No issues yet. Create your first issue
          to track your progress.
        </p>
      )}

      {/* Completion summary */}
      <div
        className="
          mt-8 flex items-center justify-between
          border-t border-border pt-5
        "
      >
        <div>
          <p className="text-sm font-medium text-text-primary">
            Completion Rate
          </p>

          <p className="mt-1 text-xs text-text-secondary">
            Overall development progress
          </p>
        </div>

        <span className="text-2xl font-bold tabular-nums text-primary">
          {stats.completionRate}%
        </span>
      </div>
    </section>
  );
}
