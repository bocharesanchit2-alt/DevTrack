
import {
  LayoutDashboard,
  RefreshCw,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { useDashboard } from "../../hooks/useDashboard";

import Button from "../../components/common/Button";
import StatsGrid from "../../components/dashboard/StatsGrid";
import IssueStatusChart from "../../components/dashboard/IssueStatusChart";
import IssueDistributionChart from "../../components/dashboard/IssueDistributionChart";
import RecentIssues from "../../components/dashboard/RecentIssues";

export default function Dashboard() {
  const { user } = useAuth();

  const {
    stats,
    isLoading,
    isRefreshing,
    error,
    refreshStats,
  } = useDashboard();

  return (
    <section className="min-w-0 space-y-8">
      {/* Animated dashboard heading */}
      <div
        className="
          dashboard-enter
          flex flex-wrap items-center
          justify-between gap-4
        "
      >
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
            <LayoutDashboard
              size={18}
              aria-hidden="true"
            />

            Overview
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-text-primary">
            Dashboard
          </h1>

          <p className="mt-2 wrap-anywhere text-sm text-text-secondary">
            Welcome back, {user?.name || "Developer"}.
            Track your development progress.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void refreshStats()}
          disabled={isLoading || isRefreshing}
          isLoading={isRefreshing}
        >
          {!isRefreshing && (
            <RefreshCw
              size={17}
              aria-hidden="true"
            />
          )}

          {isRefreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {/* Initial loading state */}
      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="
            dashboard-fade-in
            flex min-h-80 flex-col
            items-center justify-center
            rounded-2xl border border-border
            bg-white p-8 text-center shadow-sm
          "
        >
          <Loader2
            size={32}
            className="animate-spin text-primary"
            aria-hidden="true"
          />

          <p className="mt-4 text-sm font-medium text-text-primary">
            Loading your dashboard...
          </p>

          <p className="mt-2 text-xs text-text-secondary">
            Retrieving your development statistics.
          </p>
        </div>
      )}

      {/* API error state */}
      {error && (
        <div
          role="alert"
          className="
            dashboard-fade-in
            rounded-xl border border-red-200
            bg-red-50 p-5
          "
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              size={22}
              className="shrink-0 text-danger"
              aria-hidden="true"
            />

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-danger">
                Unable to load dashboard statistics
              </h2>

              <p className="mt-2 wrap-anywhere text-sm text-text-secondary">
                {error}
              </p>

              {stats && (
                <p className="mt-2 text-xs text-text-secondary">
                  Showing previously loaded statistics.
                </p>
              )}

              <div className="mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  isLoading={isRefreshing}
                  disabled={isLoading || isRefreshing}
                  onClick={() => void refreshStats()}
                >
                  Try again
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic dashboard content */}
      {!isLoading && stats && (
        <div
          className="min-w-0 space-y-6"
          aria-busy={isRefreshing}
        >
          {/* Animated statistics cards */}
          <StatsGrid stats={stats} />

          {/* Animated dashboard charts */}
          <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">
            <IssueStatusChart stats={stats} />

            <IssueDistributionChart stats={stats} />
          </div>

          {/* Animated recent development activity */}
          <RecentIssues issues={stats.recentIssues} />
        </div>
      )}
    </section>
  );
}
