import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import axios from "axios";

import { AuthContext } from "./auth-context";

import {
  loginUser,
  registerUser,
  logoutUser,
  getCurrentUser,
} from "../api/auth.api";

import {
  clearCsrfToken,
  getApiError,
} from "../api/client";

import type {
  User,
  LoginCredentials,
  RegisterCredentials,
} from "../types/auth";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<User | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [sessionError, setSessionError] =
    useState<string | null>(null);

  // Restore the existing session on application startup.
  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((response) => {
        if (!active) return;

        setUser(response.user);
        setSessionError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;

        setUser(null);
        clearCsrfToken();

        if (
          !axios.isAxiosError(error) ||
          error.response?.status !== 401
        ) {
          setSessionError(getApiError(error));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Manually refresh the authenticated user.
  const refreshUser = useCallback(async () => {
    setIsLoading(true);
    setSessionError(null);

    try {
      const response = await getCurrentUser();

      setUser(response.user);
    } catch (error) {
      setUser(null);
      clearCsrfToken();

      if (
        !axios.isAxiosError(error) ||
        error.response?.status !== 401
      ) {
        setSessionError(getApiError(error));
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  async function login(
    credentials: LoginCredentials
  ): Promise<void> {
    const response = await loginUser(credentials);

    setUser(response.user);
    setSessionError(null);
  }

  async function register(
    credentials: RegisterCredentials
  ): Promise<void> {
    await registerUser(credentials);
  }

  async function logout(): Promise<void> {
    try {
      await logoutUser();
    } catch (error) {
      if (
        !axios.isAxiosError(error) ||
        error.response?.status !== 401
      ) {
        throw error;
      }
    }

    clearCsrfToken();
    setUser(null);
    setSessionError(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        sessionError,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}