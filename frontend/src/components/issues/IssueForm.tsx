import { useState } from "react";
import type { FormEvent } from "react";

import {
  AlertCircle,
  Plus,
  Save,
} from "lucide-react";

import Button from "../common/Button";
import Input from "../common/Input";

import type {
  Issue,
  IssueType,
  IssueStatus,
  IssuePriority,
  CreateIssuePayload,
} from "../../types/issue";

interface IssueFormProps {
  initialType?: IssueType;
  initialIssue?: Issue;
  onSubmit: (
    payload: CreateIssuePayload
  ) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
  serverError?: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  dueDate?: string;
}

const fieldStyles = `
  w-full min-w-0 rounded-lg
  border border-border bg-white
  px-3 py-2.5 text-sm
  text-text-primary outline-none
  transition-colors focus:border-primary
  focus:ring-2 focus:ring-primary/10
  disabled:cursor-not-allowed
  disabled:opacity-60
`;

const labelStyles = `
  mb-2 block text-sm font-medium
  text-text-primary
`;

function toDateInputValue(
  value?: string | null
): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function IssueForm({
  initialType,
  initialIssue,
  onSubmit,
  onCancel,
  isSubmitting = false,
  serverError = "",
}: IssueFormProps) {
  const isEditing = Boolean(initialIssue);

  const [title, setTitle] = useState(
    initialIssue?.title || ""
  );

  const [description, setDescription] = useState(
    initialIssue?.description || ""
  );

  const [type, setType] = useState<IssueType>(
    initialIssue?.type || initialType || "task"
  );

  const [status, setStatus] = useState<IssueStatus>(
    initialIssue?.status || "todo"
  );

  const [priority, setPriority] =
    useState<IssuePriority>(
      initialIssue?.priority || "medium"
    );

  const [dueDate, setDueDate] = useState(
    toDateInputValue(initialIssue?.dueDate)
  );

  const [errors, setErrors] =
    useState<FormErrors>({});

  // Validate form fields
  function validateForm(): boolean {
    const nextErrors: FormErrors = {};

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      nextErrors.title = "Issue title is required.";
    } else if (trimmedTitle.length < 3) {
      nextErrors.title =
        "Title must contain at least 3 characters.";
    } else if (trimmedTitle.length > 150) {
      nextErrors.title =
        "Title cannot exceed 150 characters.";
    }

    if (description.trim().length > 5000) {
      nextErrors.description =
        "Description cannot exceed 5000 characters.";
    }

    if (
      dueDate &&
      Number.isNaN(
        new Date(`${dueDate}T23:59:59`).getTime()
      )
    ) {
      nextErrors.dueDate =
        "Please select a valid due date.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  // Submit validated issue data
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isSubmitting || !validateForm()) {
      return;
    }

    const payload: CreateIssuePayload = {
      title: title.trim(),
      description: description.trim(),
      type,
      status,
      priority,

      dueDate:
        initialIssue &&
        dueDate === toDateInputValue(initialIssue.dueDate)
          ? initialIssue.dueDate
          : dueDate
            ? new Date(
                `${dueDate}T23:59:59.999`
              ).toISOString()
            : null,
    };

    await onSubmit(payload);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="
        flex min-h-0 min-w-0
        flex-1 flex-col
      "
    >
      {/* Scrollable form body */}
      <div
        className="
          min-h-0 min-w-0 flex-1
          space-y-5 overflow-y-auto
          overscroll-contain
          px-4 py-5 sm:px-7
        "
      >
        {/* Server error */}
        {serverError && (
          <div
            role="alert"
            className="
              flex items-start gap-3 rounded-lg
              border border-red-200 bg-red-50
              p-3 text-sm text-danger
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

        {/* Issue title */}
        <Input
          label="Issue Title"
          name="title"
          placeholder="Enter a descriptive issue title"
          value={title}
          required
          maxLength={150}
          disabled={isSubmitting}
          error={errors.title}
          onChange={(event) => {
            setTitle(event.target.value);

            setErrors((previous) => ({
              ...previous,
              title: undefined,
            }));
          }}
          helperText={`${title.length}/150 characters`}
        />

        {/* Description */}
        <div className="min-w-0">
          <label
            htmlFor="issue-description"
            className={labelStyles}
          >
            Description
          </label>

          <textarea
            id="issue-description"
            name="description"
            rows={4}
            maxLength={5000}
            value={description}
            disabled={isSubmitting}
            placeholder="Describe the issue, requirements or expected behaviour..."
            aria-invalid={Boolean(errors.description)}
            aria-describedby="description-feedback"
            className={`
              ${fieldStyles}
              min-h-28 resize-y
              whitespace-pre-wrap wrap-anywhere
            `}
            onChange={(event) => {
              setDescription(event.target.value);

              setErrors((previous) => ({
                ...previous,
                description: undefined,
              }));
            }}
          />

          <div
            id="description-feedback"
            className="
              mt-1 flex flex-wrap
              justify-between gap-2
            "
          >
            <span className="wrap-anywhere text-xs text-danger">
              {errors.description}
            </span>

            <span className="ml-auto text-xs text-text-secondary">
              {description.length}/5000 characters
            </span>
          </div>
        </div>

        {/* Issue type */}
        <div className="min-w-0">
          <label
            htmlFor="issue-type"
            className={labelStyles}
          >
            Issue Type
            <span className="ml-1 text-danger">*</span>
          </label>

          <select
            id="issue-type"
            name="type"
            value={type}
            required
            disabled={isSubmitting}
            className={fieldStyles}
            onChange={(event) =>
              setType(event.target.value as IssueType)
            }
          >
            <option value="bug">Bug</option>
            <option value="task">Task</option>
            <option value="feature">Feature</option>
          </select>
        </div>

        {/* Status and priority */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label
              htmlFor="issue-status"
              className={labelStyles}
            >
              Status
            </label>

            <select
              id="issue-status"
              name="status"
              value={status}
              disabled={isSubmitting}
              className={fieldStyles}
              onChange={(event) =>
                setStatus(
                  event.target.value as IssueStatus
                )
              }
            >
              <option value="todo">To Do</option>
              <option value="in_progress">
                In Progress
              </option>
              <option value="done">Completed</option>
            </select>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="issue-priority"
              className={labelStyles}
            >
              Priority
            </label>

            <select
              id="issue-priority"
              name="priority"
              value={priority}
              disabled={isSubmitting}
              className={fieldStyles}
              onChange={(event) =>
                setPriority(
                  event.target.value as IssuePriority
                )
              }
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        {/* Due date */}
        <div className="min-w-0">
          <Input
            label="Due Date (optional)"
            name="dueDate"
            type="date"
            value={dueDate}
            disabled={isSubmitting}
            error={errors.dueDate}
            onChange={(event) => {
              setDueDate(event.target.value);

              setErrors((previous) => ({
                ...previous,
                dueDate: undefined,
              }));
            }}
            helperText="Set an optional deadline for this issue."
          />
        </div>
      </div>

      {/* Persistent action footer */}
      <footer
        className="
          shrink-0 border-t border-border
          bg-white px-4 py-4 sm:px-7
        "
      >
        <div
          className="
            grid grid-cols-1 gap-3
            min-[380px]:grid-cols-2
            sm:flex sm:justify-end
          "
        >
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onCancel}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            {!isSubmitting &&
              (isEditing ? (
                <Save size={18} aria-hidden="true" />
              ) : (
                <Plus size={18} aria-hidden="true" />
              ))}

            {isSubmitting
              ? isEditing
                ? "Saving..."
                : "Creating..."
              : isEditing
                ? "Save Changes"
                : "Create Issue"}
          </Button>
        </div>
      </footer>
    </form>
  );
}