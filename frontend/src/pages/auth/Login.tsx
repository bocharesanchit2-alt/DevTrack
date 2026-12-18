import { useState } from "react";

import type { FormEvent } from "react";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  Mail,
  LockKeyhole,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import AuthLayout from "../../components/auth/AuthLayout";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";

import { useAuth } from "../../hooks/useAuth";
import { getApiError } from "../../api/client";
import { getSafeRedirect } from "../../utils/authRedirect";

interface FormErrors {
  email?: string;
  password?: string;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const redirectTo = getSafeRedirect(location.state?.from);

  const [registrationSuccess, setRegistrationSuccess] =
    useState(
      location.state?.registrationSuccess === true
    );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] =
    useState<FormErrors>({});

  const [serverError, setServerError] =
    useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  function validateForm(): boolean {
    const newErrors: FormErrors = {};

    if (!email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      newErrors.email = "Enter a valid email address.";
    } else if (email.trim().length > 254) {
      newErrors.email = "Email address is too long.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (
      new TextEncoder().encode(password).length > 72
    ) {
      newErrors.password = "Password is too long.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isSubmitting) return;

    setServerError("");
    setRegistrationSuccess(false);

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });

      navigate(redirectTo, {
        replace: true,
      });
    } catch (error) {
      setServerError(getApiError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your DevTrack workspace and stay on top of your development tasks."
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
        noValidate
      >
        {registrationSuccess && (
          <div
            role="status"
            className="
              flex items-start gap-3 rounded-lg
              border border-green-200 bg-green-50
              p-4 text-sm text-success
            "
          >
            <CheckCircle2
              size={20}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />

            <div>
              <p className="font-semibold">
                Account created successfully!
              </p>

              <p className="mt-1">
                You can now sign in using your credentials.
              </p>
            </div>
          </div>
        )}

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
            setServerError("");

            setErrors((previous) => ({
              ...previous,
              email: undefined,
            }));
          }}
        />

        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={password}
          required
          disabled={isSubmitting}
          error={errors.password}
          icon={<LockKeyhole size={18} />}
          onChange={(event) => {
            setPassword(event.target.value);
            setServerError("");

            setErrors((previous) => ({
              ...previous,
              password: undefined,
            }));
          }}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
        >
          {isSubmitting ? (
            "Signing in..."
          ) : (
            <>
              Sign in
              <ArrowRight
                size={18}
                aria-hidden="true"
              />
            </>
          )}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-text-secondary">
        New to DevTrack?{" "}

        <Link
          to="/register"
          className="
            font-semibold text-primary
            transition-colors
            hover:text-primary-hover
            hover:underline
          "
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}