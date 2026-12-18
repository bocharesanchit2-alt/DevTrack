import { useEffect, useState } from "react";

import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  X,
  ArrowDownUp,
  CalendarDays,
} from "lucide-react";

import Button from "../common/Button";

import type {
  IssueFilters as IssueFiltersType,
  IssueType,
  IssueStatus,
  IssuePriority,
  IssueSortBy,
  SortOrder,
} from "../../types/issue";

interface IssueFiltersProps {
  filters: IssueFiltersType;
  initialType?: IssueType;
  onChange: (
    updates: Partial<IssueFiltersType>
  ) => void;
  onReset: () => void;
  disabled?: boolean;
  total?: number;
}

const labelStyles = `
  mb-2 block text-sm font-medium
  text-text-primary
`;

const fieldStyles = `
  w-full min-w-0 rounded-lg
  border border-border bg-white
  px-3 py-2.5 text-sm
  text-text-primary outline-none
  transition-colors
  focus:border-primary
  focus:ring-2 focus:ring-primary/10
  disabled:cursor-not-allowed
  disabled:opacity-50
`;

export default function IssueFilters({
  filters,
  initialType,
  onChange,
  onReset,
  disabled = false,
  total = 0,
}: IssueFiltersProps) {
  const [search, setSearch] = useState(
    filters.q || ""
  );

  const [showAdvanced, setShowAdvanced] =
    useState(false);

  const [dateFrom, setDateFrom] = useState(
    filters.dueDateFrom?.slice(0, 10) || ""
  );

  const [dateTo, setDateTo] = useState(
    filters.dueDateTo?.slice(0, 10) || ""
  );

  // Track externally applied filters
  const [previousFilters, setPreviousFilters] =
    useState({
      q: filters.q,
      dueDateFrom: filters.dueDateFrom,
      dueDateTo: filters.dueDateTo,
    });

  // Synchronize local state without useEffect
  if (
    previousFilters.q !== filters.q ||
    previousFilters.dueDateFrom !==
      filters.dueDateFrom ||
    previousFilters.dueDateTo !==
      filters.dueDateTo
  ) {
    setPreviousFilters({
      q: filters.q,
      dueDateFrom: filters.dueDateFrom,
      dueDateTo: filters.dueDateTo,
    });

    if (previousFilters.q !== filters.q) {
      setSearch(filters.q || "");
    }

    if (
      previousFilters.dueDateFrom !==
      filters.dueDateFrom
    ) {
      setDateFrom(
        filters.dueDateFrom?.slice(0, 10) || ""
      );
    }

    if (
      previousFilters.dueDateTo !==
      filters.dueDateTo
    ) {
      setDateTo(
        filters.dueDateTo?.slice(0, 10) || ""
      );
    }
  }

  // Validate date range
  const dateError =
    dateFrom && dateTo && dateFrom > dateTo
      ? "The start date must be before or equal to the end date."
      : "";

  // Debounced server-side search
  useEffect(() => {
    if (disabled) return;

    const query = search.trim();

    if (query === (filters.q || "")) {
      return;
    }

    const timer = window.setTimeout(() => {
      onChange({
        q: query || undefined,
      });
    }, 400);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search, filters.q, onChange, disabled]);

  // Count active filters
  const activeFilterCount = [
    Boolean(filters.q),

    Boolean(
      filters.type &&
        filters.type !== initialType
    ),

    Boolean(filters.status),

    Boolean(filters.priority),

    Boolean(filters.dueDateFrom),

    Boolean(filters.dueDateTo),

    Boolean(
      filters.sortBy &&
        filters.sortBy !== "updatedAt"
    ),

    Boolean(
      filters.order &&
        filters.order !== "desc"
    ),
  ].filter(Boolean).length;

  const hasPendingChanges =
    search !== (filters.q || "") ||
    dateFrom !==
      (filters.dueDateFrom?.slice(0, 10) || "") ||
    dateTo !==
      (filters.dueDateTo?.slice(0, 10) || "");

  // Reset all filters
  function handleReset() {
    setSearch("");
    setDateFrom("");
    setDateTo("");

    onReset();
  }

  // Apply due date filters
  function applyDateFilters() {
    if (dateError || disabled) return;

    onChange({
      dueDateFrom: dateFrom
        ? `${dateFrom}T00:00:00.000Z`
        : undefined,

      dueDateTo: dateTo
        ? `${dateTo}T23:59:59.999Z`
        : undefined,
    });
  }

  return (
    <section
      aria-label="Issue search and filters"
      className="
        min-w-0 space-y-5 rounded-2xl
        border border-border bg-white
        p-4 shadow-sm sm:p-6
      "
    >
      {/* Filter header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-xl bg-accent
              text-primary
            "
          >
            <SlidersHorizontal
              size={20}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <h2 className="font-semibold text-text-primary">
              Search & Filters
            </h2>

            <p className="mt-1 text-xs text-text-secondary">
              Find and organize your issues.
            </p>
          </div>
        </div>

        {activeFilterCount > 0 && (
          <span
            className="
              rounded-full bg-accent
              px-3 py-1 text-xs
              font-medium text-primary
            "
          >
            {activeFilterCount} active
          </span>
        )}
      </div>

      {/* Search input */}
      <div>
        <label
          htmlFor="issue-search"
          className={labelStyles}
        >
          Search Issues
        </label>

        <div className="relative min-w-0">
          <Search
            size={19}
            aria-hidden="true"
            className="
              pointer-events-none absolute
              left-3 top-1/2
              -translate-y-1/2
              text-text-secondary
            "
          />

          <input
            id="issue-search"
            type="search"
            value={search}
            maxLength={100}
            disabled={disabled}
            autoComplete="off"
            placeholder="Search by title or description..."
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className={`
              ${fieldStyles}
              py-3 pl-11 pr-11
              [&::-webkit-search-cancel-button]:hidden
            `}
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search"
              disabled={disabled}
              onClick={() => setSearch("")}
              className="
                absolute right-3 top-1/2
                -translate-y-1/2
                rounded-md p-1
                text-text-secondary
                hover:bg-surface
                hover:text-primary
                disabled:opacity-50
              "
            >
              <X
                size={17}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <p className="mt-2 text-xs text-text-secondary">
          Results update automatically as you type.
        </p>
      </div>

      {/* Primary filters */}
      <div
        className="
          grid min-w-0 grid-cols-1
          gap-4 sm:grid-cols-2
          xl:grid-cols-3
        "
      >
        {/* Issue type */}
        <div className="min-w-0">
          <label
            htmlFor="filter-type"
            className={labelStyles}
          >
            Issue Type
          </label>

          <select
            id="filter-type"
            value={initialType || filters.type || ""}
            disabled={
              disabled || Boolean(initialType)
            }
            onChange={(event) =>
              onChange({
                type:
                  (event.target.value as IssueType) ||
                  undefined,
              })
            }
            className={fieldStyles}
          >
            <option value="">All Types</option>
            <option value="bug">Bug</option>
            <option value="task">Task</option>
            <option value="feature">Feature</option>
          </select>

          {initialType && (
            <p className="mt-1 text-xs text-text-secondary">
              Fixed by the current issue category.
            </p>
          )}
        </div>

        {/* Status */}
        <div className="min-w-0">
          <label
            htmlFor="filter-status"
            className={labelStyles}
          >
            Status
          </label>

          <select
            id="filter-status"
            value={filters.status || ""}
            disabled={disabled}
            onChange={(event) =>
              onChange({
                status:
                  (event.target.value as IssueStatus) ||
                  undefined,
              })
            }
            className={fieldStyles}
          >
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">
              In Progress
            </option>
            <option value="done">
              Completed
            </option>
          </select>
        </div>

        {/* Priority */}
        <div className="min-w-0">
          <label
            htmlFor="filter-priority"
            className={labelStyles}
          >
            Priority
          </label>

          <select
            id="filter-priority"
            value={filters.priority || ""}
            disabled={disabled}
            onChange={(event) =>
              onChange({
                priority:
                  (event.target.value as IssuePriority) ||
                  undefined,
              })
            }
            className={fieldStyles}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      {/* Advanced filter toggle */}
      <button
        type="button"
        aria-expanded={showAdvanced}
        aria-controls="advanced-issue-filters"
        onClick={() =>
          setShowAdvanced(
            (previous) => !previous
          )
        }
        className="
          flex items-center gap-2
          rounded-lg text-sm font-medium
          text-primary hover:text-primary-hover
        "
      >
        <SlidersHorizontal
          size={17}
          aria-hidden="true"
        />

        {showAdvanced
          ? "Hide Advanced Filters"
          : "Show Advanced Filters"}
      </button>

      {/* Advanced filters */}
      <div
        id="advanced-issue-filters"
        hidden={!showAdvanced}
        className="
          min-w-0 space-y-5
          rounded-xl border border-border
          bg-surface p-4
        "
      >
        {/* Sorting controls */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
            <ArrowDownUp
              size={17}
              className="text-primary"
              aria-hidden="true"
            />

            Sorting
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="filter-sort"
                className={labelStyles}
              >
                Sort By
              </label>

              <select
                id="filter-sort"
                value={filters.sortBy || "updatedAt"}
                disabled={disabled}
                onChange={(event) =>
                  onChange({
                    sortBy:
                      event.target.value as IssueSortBy,
                  })
                }
                className={fieldStyles}
              >
                <option value="updatedAt">
                  Last Updated
                </option>

                <option value="createdAt">
                  Date Created
                </option>

                <option value="dueDate">
                  Due Date
                </option>

                <option value="title">
                  Issue Title
                </option>

                <option value="priority">
                  Priority
                </option>
              </select>
            </div>

            <div className="min-w-0">
              <label
                htmlFor="filter-order"
                className={labelStyles}
              >
                Sort Order
              </label>

              <select
                id="filter-order"
                value={filters.order || "desc"}
                disabled={disabled}
                onChange={(event) =>
                  onChange({
                    order:
                      event.target.value as SortOrder,
                  })
                }
                className={fieldStyles}
              >
                <option value="asc">
                  Ascending
                </option>

                <option value="desc">
                  Descending
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Due date filters */}
        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
            <CalendarDays
              size={17}
              className="text-primary"
              aria-hidden="true"
            />

            Due Date Range
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="filter-date-from"
                className={labelStyles}
              >
                From
              </label>

              <input
                id="filter-date-from"
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                disabled={disabled}
                aria-invalid={Boolean(dateError)}
                aria-describedby={
                  dateError
                    ? "date-filter-error"
                    : undefined
                }
                onChange={(event) =>
                  setDateFrom(event.target.value)
                }
                className={fieldStyles}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="filter-date-to"
                className={labelStyles}
              >
                To
              </label>

              <input
                id="filter-date-to"
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                disabled={disabled}
                aria-invalid={Boolean(dateError)}
                aria-describedby={
                  dateError
                    ? "date-filter-error"
                    : undefined
                }
                onChange={(event) =>
                  setDateTo(event.target.value)
                }
                className={fieldStyles}
              />
            </div>
          </div>

          {dateError && (
            <p
              id="date-filter-error"
              role="alert"
              className="text-xs text-danger"
            >
              {dateError}
            </p>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={
              disabled || Boolean(dateError)
            }
            onClick={applyDateFilters}
          >
            Apply Date Range
          </Button>
        </div>
      </div>

      {/* Filter footer */}
      <div
        className="
          flex flex-wrap items-center
          justify-between gap-3
          border-t border-border pt-4
        "
      >
        <p className="text-sm text-text-secondary">
          <span className="font-semibold text-text-primary">
            {total.toLocaleString()}
          </span>{" "}
          {total === 1 ? "issue" : "issues"} found
        </p>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={
            disabled ||
            (activeFilterCount === 0 &&
              !hasPendingChanges)
          }
          onClick={handleReset}
        >
          <RotateCcw
            size={16}
            aria-hidden="true"
          />

          Clear Filters
        </Button>
      </div>
    </section>
  );
}