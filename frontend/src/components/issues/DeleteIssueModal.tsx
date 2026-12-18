import { useEffect, useRef } from "react";

import {
  Trash2,
  X,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";

import Button from "../common/Button";

import {
  IssueTypeBadge,
  IssueStatusBadge,
  IssuePriorityBadge,
} from "./IssueBadges";

import type { Issue } from "../../types/issue";

interface DeleteIssueModalProps {
  isOpen: boolean;
  issue: Issue | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isDeleting?: boolean;
  serverError?: string;
}

export default function DeleteIssueModal({
  isOpen,
  issue,
  onClose,
  onConfirm,
  isDeleting = false,
  serverError = "",
}: DeleteIssueModalProps) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const cancelButtonRef =
    useRef<HTMLDivElement>(null);

  const shouldOpen = isOpen && Boolean(issue);

  // Synchronize native dialog with React state
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (shouldOpen && !dialog.open) {
      dialog.showModal();

      cancelButtonRef.current
        ?.querySelector("button")
        ?.focus();
    }

    if (!shouldOpen && dialog.open) {
      dialog.close();
    }
  }, [shouldOpen]);

  // Prevent background scrolling
  useEffect(() => {
    if (!shouldOpen) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [shouldOpen]);

  // Prevent closing during deletion
  function handleClose() {
    if (!isDeleting) {
      onClose();
    }
  }

  // Confirm deletion
  async function handleConfirm() {
    if (isDeleting || !issue) return;

    await onConfirm();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-issue-title"
      aria-describedby="delete-issue-description"
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
      className="
        fixed inset-0 m-auto
        max-h-[calc(100dvh_-_1rem)]
        w-[calc(100%_-_1rem)]
        max-w-lg overflow-hidden
        rounded-2xl border border-border
        bg-white p-0 text-text-primary
        shadow-2xl backdrop:bg-black/40
        backdrop:backdrop-blur-sm
        sm:max-h-[calc(100dvh_-_2rem)]
        sm:w-[calc(100%_-_2rem)]
      "
    >
      {shouldOpen && issue && (
        <div
          className="
            flex min-h-0 min-w-0 flex-col
            max-h-[calc(100dvh_-_1rem_-_2px)]
            sm:max-h-[calc(100dvh_-_2rem_-_2px)]
          "
        >
          {/* Fixed modal header */}
          <header
            className="
              flex shrink-0 items-start
              justify-between gap-3
              border-b border-border
              bg-white px-4 py-5
              sm:px-6
            "
          >
            <div className="flex min-w-0 items-start gap-3">
              <div
                className="
                  flex h-12 w-12 shrink-0
                  items-center justify-center
                  rounded-xl bg-red-50
                  text-danger
                "
              >
                <Trash2
                  size={24}
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0">
                <h2
                  id="delete-issue-title"
                  className="
                    text-xl font-bold
                    tracking-tight text-text-primary
                  "
                >
                  Delete Issue
                </h2>

                <p className="mt-1 text-sm text-text-secondary">
                  Confirm permanent deletion.
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close delete issue dialog"
              disabled={isDeleting}
              onClick={handleClose}
              className="
                flex h-9 w-9 shrink-0
                items-center justify-center
                rounded-lg text-text-secondary
                transition-colors
                hover:bg-surface
                hover:text-text-primary
                disabled:opacity-40
              "
            >
              <X
                size={21}
                aria-hidden="true"
              />
            </button>
          </header>

          {/* Scrollable modal content */}
          <div
            className="
              min-h-0 min-w-0 flex-1
              space-y-5 overflow-y-auto
              overscroll-contain
              px-4 py-5 sm:px-6
            "
          >
            {/* Confirmation message */}
            <p
              id="delete-issue-description"
              className="
                text-sm leading-relaxed
                text-text-secondary
              "
            >
              Are you sure you want to delete
              this issue? It will be permanently
              removed from your development
              workspace.
            </p>

            {/* Selected issue information */}
            <div
              className="
                min-w-0 space-y-3
                rounded-xl border border-border
                bg-surface p-4
              "
            >
              <p
                className="
                  text-xs font-medium uppercase
                  tracking-wide text-text-secondary
                "
              >
                Issue to be deleted
              </p>

              <h3
                className="
                  wrap-anywhere text-sm
                  font-semibold leading-relaxed
                  text-text-primary
                "
              >
                {issue.title}
              </h3>

              {issue.description && (
                <p
                  className="
                    whitespace-pre-wrap
                    wrap-anywhere text-xs
                    leading-relaxed
                    text-text-secondary
                  "
                >
                  {issue.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <IssueTypeBadge
                  type={issue.type}
                />

                <IssueStatusBadge
                  status={issue.status}
                />

                <IssuePriorityBadge
                  priority={issue.priority}
                />
              </div>
            </div>

            {/* Permanent deletion warning */}
            <div
              className="
                flex items-start gap-3
                rounded-xl border border-red-200
                bg-red-50 p-4
              "
            >
              <AlertTriangle
                size={20}
                className="shrink-0 text-danger"
                aria-hidden="true"
              />

              <div className="min-w-0">
                <p className="text-sm font-semibold text-danger">
                  This action cannot be undone.
                </p>

                <p
                  className="
                    mt-1 wrap-anywhere
                    text-xs leading-relaxed
                    text-danger
                  "
                >
                  The issue and its associated
                  information will be permanently
                  deleted.
                </p>
              </div>
            </div>

            {/* Server error */}
            {serverError && (
              <div
                role="alert"
                className="
                  flex items-start gap-3
                  rounded-lg border border-red-200
                  bg-red-50 p-3
                  text-sm text-danger
                "
              >
                <AlertCircle
                  size={19}
                  className="shrink-0"
                  aria-hidden="true"
                />

                <span className="min-w-0 wrap-anywhere">
                  {serverError}
                </span>
              </div>
            )}
          </div>

          {/* Persistent action footer */}
          <footer
            className="
              shrink-0 border-t border-border
              bg-white px-4 py-4
              sm:px-6
            "
          >
            <div
              className="
                grid grid-cols-1 gap-3
                min-[380px]:grid-cols-2
                sm:flex sm:justify-end
              "
            >
              <div ref={cancelButtonRef}>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isDeleting}
                  onClick={handleClose}
                  className="w-full sm:w-auto"
                >
                  Cancel
                </Button>
              </div>

              <Button
                type="button"
                variant="danger"
                disabled={isDeleting}
                isLoading={isDeleting}
                onClick={() => void handleConfirm()}
                className="w-full sm:w-auto"
              >
                {!isDeleting && (
                  <Trash2
                    size={18}
                    aria-hidden="true"
                  />
                )}

                {isDeleting
                  ? "Deleting..."
                  : "Delete Issue"}
              </Button>
            </div>
          </footer>
        </div>
      )}
    </dialog>
  );
}