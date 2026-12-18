
import { ChartPie } from "lucide-react";
import type { CSSProperties } from "react";

import type {
  DashboardStats,
} from "../../types/issue";

interface IssueDistributionChartProps {
  stats: DashboardStats;
}

const RADIUS = 75;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function IssueDistributionChart({
  stats,
}: IssueDistributionChartProps) {
  const distribution = [
    {
      label: "Bugs",
      value: stats.byType.bug,
      color: "#C2410C",
    },
    {
      label: "Tasks",
      value: stats.byType.task,
      color: "#EA580C",
    },
    {
      label: "Features",
      value: stats.byType.feature,
      color: "#FDBA74",
    },
  ];

  const total = stats.total;

  function getPercentage(value: number): number {
    if (total === 0) return 0;

    return Math.round((value / total) * 100);
  }

  const segments = distribution.map((item, index) => {
    const previousTotal = distribution
      .slice(0, index)
      .reduce(
        (sum, previous) => sum + previous.value,
        0
      );

    return {
      ...item,
      length:
        total > 0
          ? (item.value / total) * CIRCUMFERENCE
          : 0,
      offset:
        total > 0
          ? -(previousTotal / total) * CIRCUMFERENCE
          : 0,
    };
  });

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
          "--animation-delay": "280ms",
        } as CSSProperties
      }
    >
      {/* Chart heading */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            Issue Distribution
          </h2>

          <p className="mt-1 text-xs text-text-secondary">
            Breakdown by issue type
          </p>
        </div>

        <div
          className="
            flex h-10 w-10 shrink-0
            items-center justify-center
            rounded-xl bg-accent text-primary
          "
        >
          <ChartPie
            size={21}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Animated donut chart */}
      <div className="mx-auto my-5 w-full max-w-57.5">
        <svg
          viewBox="0 0 220 220"
          className="h-auto w-full"
          role="img"
          aria-label={`Issue distribution: ${stats.byType.bug} bugs, ${stats.byType.task} tasks, ${stats.byType.feature} features`}
        >
          {/* Background ring */}
          <circle
            cx="110"
            cy="110"
            r={RADIUS}
            fill="none"
            stroke="#F5F5F4"
            strokeWidth="23"
          />

          {/* Animated chart segments */}
          {segments.map((segment, index) =>
            segment.value > 0 ? (
              <circle
                key={segment.label}
                cx="110"
                cy="110"
                r={RADIUS}
                fill="none"
                stroke={segment.color}
                strokeWidth="23"
                strokeDasharray={`${segment.length} ${CIRCUMFERENCE}`}
                strokeDashoffset={segment.offset}
                transform="rotate(-90 110 110)"
                className="dashboard-donut-segment"
                style={
                  {
                    "--segment-length":
                      segment.length,

                    "--segment-circumference":
                      CIRCUMFERENCE,

                    "--animation-delay":
                      `${350 + index * 100}ms`,
                  } as CSSProperties
                }
              />
            ) : null
          )}

          {/* Total issue count */}
          <text
            x="110"
            y="108"
            textAnchor="middle"
            className="
              dashboard-fade-in
              fill-text-primary
              text-3xl font-bold
            "
          >
            {total.toLocaleString()}
          </text>

          <text
            x="110"
            y="130"
            textAnchor="middle"
            className="
              dashboard-fade-in
              fill-text-secondary text-xs
            "
          >
            Total issues
          </text>
        </svg>
      </div>

      {/* Animated chart legend */}
      <div className="space-y-4">
        {distribution.map((item, index) => (
          <div
            key={item.label}
            className="
              dashboard-issue-enter
              flex items-center gap-3
            "
            style={
              {
                "--animation-delay":
                  `${400 + index * 100}ms`,
              } as CSSProperties
            }
          >
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{
                backgroundColor: item.color,
              }}
              aria-hidden="true"
            />

            <span className="flex-1 text-sm font-medium text-text-primary">
              {item.label}
            </span>

            <span className="text-sm font-semibold tabular-nums text-text-primary">
              {item.value.toLocaleString()}
            </span>

            <span className="w-12 text-right text-xs tabular-nums text-text-secondary">
              {getPercentage(item.value)}%
            </span>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {total === 0 && (
        <p className="mt-5 text-center text-xs text-text-secondary">
          Issue distribution will appear when
          you create your first issue.
        </p>
      )}
    </section>
  );
}
