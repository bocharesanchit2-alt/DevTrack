import { useEffect, useRef } from "react";

import {
  Pencil,
  X,
} from "lucide-react";

import IssueForm from "./IssueForm";

import type {
  Issue,
  CreateIssuePayload,
} from "../../types/issue";

interface EditIssueModalProps {
  isOpen: boolean;
  issue: Issue | null;
  onClose: () => void;
  onSubmit: (
    payload: CreateIssuePayload
  ) => Promise<void>;
  isSubmitting?: boolean;
  serverError?: string;
}

export default function EditIssueModal({
  isOpen,
  issue,
  onClose,
  onSubmit,
  isSubmitting = false,
  serverError = "",
}: EditIssueModalProps) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const shouldOpen = isOpen && Boolean(issue);

  // Synchronize native dialog with React state
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (shouldOpen && !dialog.open) {
      dialog.showModal();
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

  // Prevent closing during submission
  function handleClose() {
    if (!isSubmitting) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="edit-issue-title"
      aria-describedby="edit-issue-description"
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
        max-h-[calc(100dvh-1rem)]
        w-[calc(100%-1rem)]
        max-w-2xl overflow-hidden
        rounded-2xl border border-border
        bg-white p-0 text-text-primary
        shadow-2xl backdrop:bg-black/40
        backdrop:backdrop-blur-sm
        sm:max-h-[calc(100dvh-2rem)]
        sm:w-[calc(100%-2rem)]
      "
    >
      {shouldOpen && issue && (
        <div
          className="
            flex min-h-0 min-w-0 flex-col
            max-h-[calc(100dvh-1rem-2px)]
            sm:max-h-[calc(100dvh-2rem-2px)]
          "
        >
          {/* Fixed modal header */}
          <header
            className="
              flex shrink-0 items-start
              justify-between gap-3
              border-b border-border
              bg-white px-4 py-4
              sm:px-7 sm:py-5
            "
          >
            <div className="flex min-w-0 items-start gap-3">
              <div
                className="
                  flex h-11 w-11 shrink-0
                  items-center justify-center
                  rounded-xl bg-accent
                  text-primary
                "
              >
                <Pencil
                  size={22}
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0">
                <h2
                  id="edit-issue-title"
                  className="
                    text-xl font-bold
                    tracking-tight text-text-primary
                  "
                >
                  Edit Issue
                </h2>

                <p
                  id="edit-issue-description"
                  className="
                    mt-1 wrap-anywhere
                    text-sm text-text-secondary
                  "
                >
                  Update your existing
                  development issue.
                </p>
              </div>
            </div>

            {/* Close button */}
            <button
              type="button"
              aria-label="Close edit issue dialog"
              disabled={isSubmitting}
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

          {/* Shared form with scrollable fields
              and persistent action footer */}
          <IssueForm
            key={issue.id}
            initialIssue={issue}
            onSubmit={onSubmit}
            onCancel={handleClose}
            isSubmitting={isSubmitting}
            serverError={serverError}
          />
        </div>
      )}
    </dialog>
  );
}