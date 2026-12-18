import { useId, useState } from "react";

import type {
  InputHTMLAttributes,
  ReactNode,
} from "react";

import { Eye, EyeOff } from "lucide-react";

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  icon?: ReactNode;
}

export default function Input({
  label,
  error,
  helperText,
  icon,
  type = "text",
  id,
  required,
  disabled,
  className = "",
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;

  const [showPassword, setShowPassword] =
    useState(false);

  const isPassword = type === "password";

  const inputType =
    isPassword && showPassword ? "text" : type;

  const descriptionId = error
    ? `${inputId}-error`
    : helperText
      ? `${inputId}-helper`
      : undefined;

  return (
    <div className="w-full space-y-2">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-text-primary"
      >
        {label}

        {required && (
          <span className="ml-1 text-danger">
            *
          </span>
        )}
      </label>

      <div className="relative">
        {icon && (
          <span
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-secondary"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}

        <input
          {...props}
          id={inputId}
          type={inputType}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={descriptionId}
          className={`
            h-12 w-full rounded-lg border
            bg-white text-sm text-text-primary
            placeholder:text-text-secondary
            transition-colors duration-200
            focus:border-primary
            focus:outline-none
            focus:ring-2 focus:ring-primary/10
            disabled:cursor-not-allowed
            disabled:bg-surface
            ${icon ? "pl-10" : "pl-3"}
            ${isPassword ? "pr-11" : "pr-3"}
            ${
              error
                ? "border-danger"
                : "border-border"
            }
            ${className}
          `}
        />

        {isPassword && (
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            className="
              absolute inset-y-0 right-0
              flex items-center px-3
              text-text-secondary
              hover:text-primary
              disabled:opacity-50
            "
          >
            {showPassword ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error ? (
        <p
          id={`${inputId}-error`}
          className="text-xs text-danger"
          role="alert"
        >
          {error}
        </p>
      ) : helperText ? (
        <p
          id={`${inputId}-helper`}
          className="text-xs text-text-secondary"
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
}