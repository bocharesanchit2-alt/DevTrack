import { useRef, useState } from "react";

import {
  ListChecks,
  RefreshCw,
  Plus,
  Bug,
  ClipboardList,
  Sparkles,
  CheckCircle2,
  X,
} from "lucide-react";

import { useSearchParams } from "react-router-dom";

import Button from "../../components/common/Button";
import IssueTable from "../../components/issues/IssueTable";
import IssueFilters from "../../components/issues/IssueFilters";
import IssuePagination from "../../components/issues/IssuePagination";
import CreateIssueModal from "../../components/issues/CreateIssueModal";
import EditIssueModal from "../../components/issues/EditIssueModal";
import DeleteIssueModal from "../../components/issues/DeleteIssueModal";

import {
  IssueLoadingState,
  IssueEmptyState,
  IssueErrorState,
} from "../../components/issues/IssueStates";

import { useIssues } from "../../hooks/useIssues";

import {
  createIssue,
  updateIssue,
  deleteIssue,
} from "../../api/issue.api";

import { getApiError } from "../../api/client";

import type {
  Issue,
  IssueType,
  CreateIssuePayload,
} from "../../types/issue";

const PAGE_CONFIG = {
  all: {
    title: "All Issues",
    description:
      "Manage, organize and track your development issues.",
    icon: ListChecks,
  },

  bug: {
    title: "Bugs",
    description:
      "Track, prioritize and resolve software bugs.",
    icon: Bug,
  },

  task: {
    title: "Tasks",
    description:
      "Organize and manage your development tasks.",
    icon: ClipboardList,
  },

  feature: {
    title: "Features",
    description:
      "Plan and track new product features.",
    icon: Sparkles,
  },
};

interface SuccessNotification {
  title: string;
  message: string;
}

export default function Issues() {
  const [searchParams] = useSearchParams();

  const requestedType = searchParams.get("type");

  const issueType: IssueType | undefined =
    requestedType === "bug" ||
    requestedType === "task" ||
    requestedType === "feature"
      ? requestedType
      : undefined;

  return (
    <IssueWorkspace
      key={issueType || "all"}
      issueType={issueType}
    />
  );
}

interface IssueWorkspaceProps {
  issueType?: IssueType;
}

function IssueWorkspace({
  issueType,
}: IssueWorkspaceProps) {
  const {
    issues,
    filters,
    pagination,
    isLoading,
    isRefreshing,
    error,
    updateFilters,
    changePage,
    changeLimit,
    resetFilters,
    refreshIssues,
  } = useIssues(issueType);

  // Create issue state
  const [isCreateModalOpen, setIsCreateModalOpen] =
    useState(false);

  const [isCreating, setIsCreating] =
    useState(false);

  const [createError, setCreateError] =
    useState("");

  // Edit issue state
  const [selectedIssue, setSelectedIssue] =
    useState<Issue | null>(null);

  const [isUpdating, setIsUpdating] =
    useState(false);

  const [updateError, setUpdateError] =
    useState("");

  // Delete issue state
  const [issueToDelete, setIssueToDelete] =
    useState<Issue | null>(null);

  const [isDeleting, setIsDeleting] =
    useState(false);

  const [deleteError, setDeleteError] =
    useState("");

  // Filter reset state
  const [filterResetKey, setFilterResetKey] =
    useState(0);

  // Success notification state
  const [notification, setNotification] =
    useState<SuccessNotification | null>(null);

  // Prevent duplicate and concurrent mutations
  const submissionLock = useRef(false);

  const isMutating =
    isCreating || isUpdating || isDeleting;

  const isModalOpen =
    isCreateModalOpen ||
    Boolean(selectedIssue) ||
    Boolean(issueToDelete);

  const isPaginationDisabled =
    isLoading ||
    isRefreshing ||
    isMutating ||
    isModalOpen ||
    Boolean(error);

  const config = PAGE_CONFIG[issueType || "all"];

  const Icon = config.icon;

  // Detect active search and filters
  const hasFilters = Boolean(
    filters.q ||
      filters.status ||
      filters.priority ||
      filters.dueDateFrom ||
      filters.dueDateTo ||
      (filters.type &&
        filters.type !== issueType) ||
      (filters.sortBy &&
        filters.sortBy !== "updatedAt") ||
      (filters.order &&
        filters.order !== "desc")
  );

  // Reset applied filters and pending input state
  function handleResetFilters() {
    if (submissionLock.current) return;

    resetFilters();

    setFilterResetKey(
      (previous) => previous + 1
    );
  }

  // Handle pagination navigation
  function handlePageChange(page: number) {
    if (
      submissionLock.current ||
      isPaginationDisabled
    ) {
      return;
    }

    changePage(page);
  }

  // Handle rows per page selection
  function handleLimitChange(limit: number) {
    if (
      submissionLock.current ||
      isPaginationDisabled
    ) {
      return;
    }

    changeLimit(limit);
  }

  // Open create modal
  function openCreateModal() {
    if (submissionLock.current) return;

    setCreateError("");
    setNotification(null);

    setSelectedIssue(null);
    setIssueToDelete(null);

    setIsCreateModalOpen(true);
  }

  // Close create modal
  function closeCreateModal() {
    if (submissionLock.current) return;

    setIsCreateModalOpen(false);
    setCreateError("");
  }

  // Open edit modal
  function openEditModal(issue: Issue) {
    if (submissionLock.current) return;

    setUpdateError("");
    setNotification(null);

    setIsCreateModalOpen(false);
    setIssueToDelete(null);

    setSelectedIssue(issue);
  }

  // Close edit modal
  function closeEditModal() {
    if (submissionLock.current) return;

    setSelectedIssue(null);
    setUpdateError("");
  }

  // Open delete confirmation modal
  function openDeleteModal(issue: Issue) {
    if (submissionLock.current) return;

    setDeleteError("");
    setNotification(null);

    setIsCreateModalOpen(false);
    setSelectedIssue(null);

    setIssueToDelete(issue);
  }

  // Close delete confirmation modal
  function closeDeleteModal() {
    if (submissionLock.current) return;

    setIssueToDelete(null);
    setDeleteError("");
  }

  // Create issue
  async function handleCreateIssue(
    payload: CreateIssuePayload
  ): Promise<void> {
    if (submissionLock.current) return;

    submissionLock.current = true;

    setIsCreating(true);
    setCreateError("");
    setNotification(null);

    try {
      const response = await createIssue(payload);

      const createdIssue = response.data;

      setIsCreateModalOpen(false);

      const isDifferentCategory =
        issueType &&
        createdIssue.type !== issueType;

      setNotification({
        title: "Issue created successfully",

        message: isDifferentCategory
          ? `"${createdIssue.title}" was created successfully. View it in All Issues or its corresponding category.`
          : `"${createdIssue.title}" was created successfully.`,
      });

      await refreshIssues();
    } catch (error) {
      setCreateError(getApiError(error));
    } finally {
      submissionLock.current = false;

      setIsCreating(false);
    }
  }

  // Update existing issue
  async function handleUpdateIssue(
    payload: CreateIssuePayload
  ): Promise<void> {
    if (
      submissionLock.current ||
      !selectedIssue
    ) {
      return;
    }

    submissionLock.current = true;

    setIsUpdating(true);
    setUpdateError("");
    setNotification(null);

    try {
      const response = await updateIssue(
        selectedIssue.id,
        payload
      );

      const updatedIssue = response.data;

      setSelectedIssue(null);

      const isDifferentCategory =
        issueType &&
        updatedIssue.type !== issueType;

      setNotification({
        title: "Issue updated successfully",

        message: isDifferentCategory
          ? `"${updatedIssue.title}" was updated successfully and moved to its new category.`
          : `"${updatedIssue.title}" was updated successfully.`,
      });

      await refreshIssues();
    } catch (error) {
      setUpdateError(getApiError(error));
    } finally {
      submissionLock.current = false;

      setIsUpdating(false);
    }
  }

  // Permanently delete selected issue
  async function handleDeleteIssue(): Promise<void> {
    if (
      submissionLock.current ||
      !issueToDelete
    ) {
      return;
    }

    submissionLock.current = true;

    setIsDeleting(true);
    setDeleteError("");
    setNotification(null);

    const targetIssue = issueToDelete;

    try {
      await deleteIssue(targetIssue.id);

      // Close modal after successful deletion
      setIssueToDelete(null);

      // Display success notification
      setNotification({
        title: "Issue deleted successfully",

        message: `"${targetIssue.title}" has been permanently removed from your workspace.`,
      });

      // Refresh issues and recover invalid pages
      await refreshIssues();
    } catch (error) {
      // Keep confirmation modal open on failure
      setDeleteError(getApiError(error));
    } finally {
      submissionLock.current = false;

      setIsDeleting(false);
    }
  }

  return (
    <section className="min-w-0 space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
            <Icon
              size={18}
              aria-hidden="true"
            />

            Issue Management
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-text-primary">
            {config.title}
          </h1>

          <p className="mt-2 text-sm text-text-secondary">
            {config.description}
          </p>
        </div>

        {/* Page actions */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={() => void refreshIssues()}
            disabled={
              isLoading ||
              isRefreshing ||
              isMutating
            }
            isLoading={isRefreshing}
          >
            {!isRefreshing && (
              <RefreshCw
                size={17}
                aria-hidden="true"
              />
            )}

            {isRefreshing
              ? "Refreshing..."
              : "Refresh"}
          </Button>

          <Button
            onClick={openCreateModal}
            disabled={isMutating}
          >
            <Plus
              size={18}
              aria-hidden="true"
            />

            Create Issue
          </Button>
        </div>
      </div>

      {/* Success notification */}
      {notification && (
        <div
          role="status"
          aria-live="polite"
          className="
            flex items-start gap-3 rounded-xl
            border border-green-200 bg-green-50
            p-4 text-sm text-success
          "
        >
          <CheckCircle2
            size={21}
            className="shrink-0"
            aria-hidden="true"
          />

          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              {notification.title}
            </p>

            <p className="mt-1 wrap-anywhere">
              {notification.message}
            </p>
          </div>

          <button
            type="button"
            aria-label="Dismiss success notification"
            onClick={() => setNotification(null)}
            className="
              shrink-0 rounded-md p-1
              transition-colors
              hover:bg-green-100
            "
          >
            <X
              size={18}
              aria-hidden="true"
            />
          </button>
        </div>
      )}

      {/* Search, filters and sorting */}
      <IssueFilters
        key={filterResetKey}
        filters={filters}
        initialType={issueType}
        onChange={updateFilters}
        onReset={handleResetFilters}
        disabled={isMutating || isModalOpen}
        total={pagination.total}
      />

      {/* Issue results */}
      <div
        className="min-w-0 space-y-4"
        aria-busy={
          isLoading ||
          isRefreshing ||
          isMutating
        }
      >
        {/* Loading state */}
        {isLoading && <IssueLoadingState />}

        {/* Error state */}
        {!isLoading && error && (
          <IssueErrorState
            message={error}
            onRetry={() => void refreshIssues()}
            isRetrying={isRefreshing}
          />
        )}

        {/* Empty state */}
        {!isLoading &&
          !error &&
          issues.length === 0 && (
            <IssueEmptyState
              hasFilters={hasFilters}
              onReset={handleResetFilters}
              onCreate={openCreateModal}
            />
          )}

        {/* Issue table */}
        {!isLoading &&
          !error &&
          issues.length > 0 && (
            <div className="min-w-0 space-y-4">
              <IssueTable
                issues={issues}
                onEdit={
                  isMutating ||
                  isRefreshing ||
                  isModalOpen
                    ? undefined
                    : openEditModal
                }
                onDelete={
                  isMutating ||
                  isRefreshing ||
                  isModalOpen
                    ? undefined
                    : openDeleteModal
                }
              />

              {/* Active filter indicator */}
              {hasFilters && (
                <div className="flex justify-end">
                  <span
                    className="
                      rounded-full bg-accent
                      px-3 py-1 text-xs
                      font-medium text-primary
                    "
                  >
                    Filters applied
                  </span>
                </div>
              )}
            </div>
          )}

        {/* Server-side pagination */}
        {!error &&
          (!isLoading ||
            pagination.total > 0) && (
            <IssuePagination
              pagination={pagination}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
              disabled={isPaginationDisabled}
            />
          )}
      </div>

      {/* Create issue modal */}
      <CreateIssueModal
        isOpen={isCreateModalOpen}
        initialType={issueType}
        onClose={closeCreateModal}
        onSubmit={handleCreateIssue}
        isSubmitting={isCreating}
        serverError={createError}
      />

      {/* Edit issue modal */}
      <EditIssueModal
        isOpen={Boolean(selectedIssue)}
        issue={selectedIssue}
        onClose={closeEditModal}
        onSubmit={handleUpdateIssue}
        isSubmitting={isUpdating}
        serverError={updateError}
      />

      {/* Delete issue confirmation modal */}
      <DeleteIssueModal
        isOpen={Boolean(issueToDelete)}
        issue={issueToDelete}
        onClose={closeDeleteModal}
        onConfirm={handleDeleteIssue}
        isDeleting={isDeleting}
        serverError={deleteError}
      />
    </section>
  );
}