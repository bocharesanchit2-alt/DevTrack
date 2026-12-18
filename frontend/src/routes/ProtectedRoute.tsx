import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { AlertCircle } from "lucide-react";

import { useAuth } from "../hooks/useAuth";

import LoadingScreen from "../components/common/LoadingScreen";
import Button from "../components/common/Button";

export default function ProtectedRoute() {
  const location = useLocation();

  const {
    isAuthenticated,
    isLoading,
    sessionError,
    refreshUser,
  } = useAuth();

  if (isLoading) {
    return (
      <LoadingScreen message="Verifying your session..." />
    );
  }

  if (sessionError) {
    return (
      <main
        className="
          flex min-h-screen items-center
          justify-center bg-surface px-6
        "
      >
        <div
          className="
            w-full max-w-md rounded-2xl
            border border-border bg-white
            p-8 text-center shadow-sm
          "
        >
          <div
            className="
              mx-auto mb-5 flex h-14 w-14
              items-center justify-center
              rounded-full bg-red-50 text-danger
            "
          >
            <AlertCircle
              size={28}
              aria-hidden="true"
            />
          </div>

          <h1 className="text-xl font-bold text-text-primary">
            Unable to verify your session
          </h1>

          <p
            role="alert"
            className="mt-3 text-sm text-text-secondary"
          >
            {sessionError}
          </p>

          <Button
            fullWidth
            className="mt-6"
            onClick={() => {
              void refreshUser();
            }}
          >
            Try again
          </Button>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from:
            location.pathname +
            location.search +
            location.hash,
        }}
      />
    );
  }

  return <Outlet />;
}
