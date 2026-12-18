import {
  Loader2,
  ClipboardList,
  SearchX,
  AlertCircle,
  RefreshCw,
  Plus,
} from "lucide-react";

import Button from "../common/Button";

const containerStyles = `
  flex min-h-80 flex-col items-center
  justify-center rounded-2xl border
  border-border bg-white p-8
  text-center shadow-sm
`;

// Loading state
export function IssueLoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      className={containerStyles}
    >
      <Loader2
        size={34}
        className="animate-spin text-primary"
        aria-hidden="true"
      />

      <h2 className="mt-5 text-base font-semibold text-text-primary">
        Loading issues...
      </h2>

      <p className="mt-2 text-sm text-text-secondary">
        Retrieving your development issues.
      </p>
    </div>
  );
}

// Empty state
interface IssueEmptyStateProps {
  hasFilters?: boolean;
  onCreate?: () => void;
  onReset?: () => void;
}

export function IssueEmptyState({
  hasFilters = false,
  onCreate,
  onReset,
}: IssueEmptyStateProps) {
  const Icon = hasFilters
    ? SearchX
    : ClipboardList;

  return (
    <div className={containerStyles}>
      <div
        className="
          flex h-16 w-16 items-center
          justify-center rounded-2xl
          bg-accent text-primary
        "
      >
        <Icon
          size={30}
          aria-hidden="true"
        />
      </div>

      <h2 className="mt-5 text-lg font-semibold text-text-primary">
        {hasFilters
          ? "No matching issues"
          : "No issues yet"}
      </h2>

      <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
        {hasFilters
          ? "Try changing your search or filters to find more issues."
          : "Create your first issue to start tracking your development activity."}
      </p>

      {hasFilters && onReset && (
        <Button
          variant="outline"
          className="mt-6"
          onClick={onReset}
        >
          Clear filters
        </Button>
      )}

      {!hasFilters && onCreate && (
        <Button
          className="mt-6"
          onClick={onCreate}
        >
          <Plus
            size={18}
            aria-hidden="true"
          />

          Create Issue
        </Button>
      )}
    </div>
  );
}

// Error state
interface IssueErrorStateProps {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
}

export function IssueErrorState({
  message,
  onRetry,
  isRetrying = false,
}: IssueErrorStateProps) {
  return (
    <div
      role="alert"
      className={containerStyles}
    >
      <div
        className="
          flex h-16 w-16 items-center
          justify-center rounded-2xl
          bg-red-50 text-danger
        "
      >
        <AlertCircle
          size={30}
          aria-hidden="true"
        />
      </div>

      <h2 className="mt-5 text-lg font-semibold text-text-primary">
        Unable to load issues
      </h2>

      <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
        {message}
      </p>

      <Button
        variant="outline"
        className="mt-6"
        onClick={onRetry}
        isLoading={isRetrying}
        disabled={isRetrying}
      >
        {!isRetrying && (
          <RefreshCw
            size={17}
            aria-hidden="true"
          />
        )}

        {isRetrying
          ? "Retrying..."
          : "Try again"}
      </Button>
    </div>
  );
}