
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";

type StatTone =
  | "primary"
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "danger";

interface StatCardProps {
  title: string;
  value: number | string;
  description: string;
  icon: LucideIcon;
  tone?: StatTone;
  delay?: number;
}

const toneStyles: Record<StatTone, string> = {
  primary: "bg-accent text-primary",
  neutral: "bg-stone-100 text-stone-600",
  info: "bg-blue-50 text-info",
  success: "bg-green-50 text-success",
  warning: "bg-amber-50 text-warning",
  danger: "bg-red-50 text-danger",
};

function AnimatedValue({
  value,
}: {
  value: number | string;
}) {
  const isPercentage =
    typeof value === "string" && value.endsWith("%");

  const target =
    typeof value === "number"
      ? value
      : Number.parseFloat(value);

  const canAnimate = Number.isFinite(target);

  const [displayValue, setDisplayValue] = useState(
    canAnimate ? 0 : target
  );

  useEffect(() => {
    if (!canAnimate) return;

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let frameId = 0;
    let startTime: number | null = null;

    const duration = 800;

    function animate(timestamp: number) {
      if (motionPreference.matches) {
        setDisplayValue(target);
        return;
      }

      if (startTime === null) {
        startTime = timestamp;
      }

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      );

      const easedProgress =
        1 - Math.pow(1 - progress, 3);

      setDisplayValue(
        Math.round(target * easedProgress)
      );

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        setDisplayValue(target);
      }
    }

    frameId = requestAnimationFrame(animate);

    function handleMotionChange() {
      if (motionPreference.matches) {
        cancelAnimationFrame(frameId);
        setDisplayValue(target);
      }
    }

    motionPreference.addEventListener(
      "change",
      handleMotionChange
    );

    return () => {
      cancelAnimationFrame(frameId);

      motionPreference.removeEventListener(
        "change",
        handleMotionChange
      );
    };
  }, [target, canAnimate]);

  const formattedValue =
    typeof value === "number"
      ? value.toLocaleString()
      : value;

  if (!canAnimate) {
    return <>{formattedValue}</>;
  }

  return (
    <>
      <span className="sr-only">
        {formattedValue}
      </span>

      <span aria-hidden="true">
        {displayValue.toLocaleString()}
        {isPercentage ? "%" : ""}
      </span>
    </>
  );
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "primary",
  delay = 0,
}: StatCardProps) {
  return (
    <div
      className="dashboard-stat-enter"
      style={
        {
          "--animation-delay": `${delay}ms`,
        } as CSSProperties
      }
    >
      <article
        className="
          dashboard-stat-card
          min-w-0 rounded-2xl border
          border-border bg-white p-5
          shadow-sm sm:p-6
        "
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-text-secondary">
            {title}
          </h2>

          <div
            className={`
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-xl ${toneStyles[tone]}
            `}
          >
            <Icon
              size={22}
              aria-hidden="true"
            />
          </div>
        </div>

        <p
          className="
            mt-4 wrap-break-word text-3xl
            font-bold tracking-tight
            text-text-primary tabular-nums
          "
        >
          <AnimatedValue value={value} />
        </p>

        <p className="mt-2 text-xs leading-relaxed text-text-secondary">
          {description}
        </p>
      </article>
    </div>
  );
}
