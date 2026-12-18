import { useState } from "react";

import type { FormEvent } from "react";

import { Link, useNavigate } from "react-router-dom";

import {
  User,
  Mail,
  LockKeyhole,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

import AuthLayout from "../../components/auth/AuthLayout";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";

import { useAuth } from "../../hooks/useAuth";
import { getApiError } from "../../api/client";

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [errors, setErrors] =
    useState<FormErrors>({});

  const [serverError, setServerError] =
    useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  function validateForm(): boolean {
    const newErrors: FormErrors = {};

    if (name.trim().length < 2) {
      newErrors.name =
        "Name must contain at least 2 characters.";
    } else if (name.trim().length > 80) {
      newErrors.name =
        "Name cannot exceed 80 characters.";
    }

    if (!email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      newErrors.email = "Enter a valid email address.";
    } else if (email.trim().length > 254) {
      newErrors.email = "Email address is too long.";
    }

    if (password.length < 8) {
      newErrors.password =
        "Password must contain at least 8 characters.";
    } else if (
      new TextEncoder().encode(password).length > 72
    ) {
      newErrors.password =
        "Password cannot exceed 72 bytes.";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword =
        "Please confirm your password.";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword =
        "Passwords do not match.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  function clearFieldError(field: keyof FormErrors) {
    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setServerError("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isSubmitting) return;

    setServerError("");

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      navigate("/login", {
        replace: true,
        state: {
          registrationSuccess: true,
        },
      });
    } catch (error) {
      setServerError(getApiError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start organizing your development tasks and managing issues with DevTrack."
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
        noValidate
      >
        {serverError && (
          <div
            role="alert"
            className="
              flex items-start gap-3 rounded-lg
              border border-red-200 bg-red-50
              p-4 text-sm text-danger
            "
          >
            <AlertCircle
              size={19}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />

            <p>{serverError}</p>
          </div>
        )}

        <Input
          label="Full name"
          name="name"
          placeholder="Enter your full name"
          autoComplete="name"
          value={name}
          required
          disabled={isSubmitting}
          error={errors.name}
          icon={<User size={18} />}
          onChange={(event) => {
            setName(event.target.value);
            clearFieldError("name");
          }}
        />

        <Input
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          required
          disabled={isSubmitting}
          error={errors.email}
          icon={<Mail size={18} />}
          onChange={(event) => {
            setEmail(event.target.value);
            clearFieldError("email");
          }}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="Create a password"
          autoComplete="new-password"
          value={password}
          required
          disabled={isSubmitting}
          error={errors.password}
          helperText="Use at least 8 characters."
          icon={<LockKeyhole size={18} />}
          onChange={(event) => {
            setPassword(event.target.value);
            clearFieldError("password");
            clearFieldError("confirmPassword");
          }}
        />

        <Input
          label="Confirm password"
          name="confirmPassword"
          type="password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={confirmPassword}
          required
          disabled={isSubmitting}
          error={errors.confirmPassword}
          icon={<LockKeyhole size={18} />}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            clearFieldError("confirmPassword");
          }}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
        >
          {isSubmitting ? (
            "Creating account..."
          ) : (
            <>
              Create account
              <ArrowRight
                size={18}
                aria-hidden="true"
              />
            </>
          )}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-text-secondary">
        Already have an account?{" "}

        <Link
          to="/login"
          className="
            font-semibold text-primary
            transition-colors
            hover:text-primary-hover
            hover:underline
          "
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}