
import {
  Layers,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from "lucide-react";

import StatCard from "./StatCard";

import type {
  DashboardStats,
} from "../../types/issue";

interface StatsGridProps {
  stats: DashboardStats;
}

export default function StatsGrid({
  stats,
}: StatsGridProps) {
  return (
    <div
      className="
        grid grid-cols-1 gap-4
        sm:grid-cols-2
        xl:grid-cols-3
        sm:gap-6
      "
    >
      <StatCard
        title="Total Issues"
        value={stats.total}
        description="All development issues"
        icon={Layers}
        tone="primary"
        delay={0}
      />

      <StatCard
        title="To Do"
        value={stats.byStatus.todo}
        description="Waiting to be started"
        icon={ClipboardList}
        tone="neutral"
        delay={80}
      />

      <StatCard
        title="In Progress"
        value={stats.byStatus.in_progress}
        description="Currently being worked on"
        icon={Clock}
        tone="info"
        delay={160}
      />

      <StatCard
        title="Completed"
        value={stats.byStatus.done}
        description="Successfully completed issues"
        icon={CheckCircle2}
        tone="success"
        delay={240}
      />

      <StatCard
        title="Overdue"
        value={stats.overdue}
        description="Issues requiring your attention"
        icon={AlertCircle}
        tone="danger"
        delay={320}
      />

      <StatCard
        title="Completion Rate"
        value={`${stats.completionRate}%`}
        description="Overall issue completion"
        icon={TrendingUp}
        tone="primary"
        delay={400}
      />
    </div>
  );
}
