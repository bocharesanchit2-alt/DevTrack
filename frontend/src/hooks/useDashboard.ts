import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { getDashboardStats } from "../api/dashboard.api";
import { getApiError } from "../api/client";

import type { DashboardStats } from "../types/issue";

export function useDashboard() {
  const [stats, setStats] =
    useState<DashboardStats | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isRefreshing, setIsRefreshing] =
    useState(false);

  const [error, setError] = useState("");

  const requestId = useRef(0);

  // Initial dashboard data fetching
  useEffect(() => {
    const currentRequest = ++requestId.current;

    getDashboardStats()
      .then((response) => {
        if (currentRequest !== requestId.current) {
          return;
        }

        setStats(response.data);
        setError("");
      })
      .catch((error: unknown) => {
        if (currentRequest !== requestId.current) {
          return;
        }

        setError(getApiError(error));
      })
      .finally(() => {
        if (currentRequest === requestId.current) {
          setIsLoading(false);
        }
      });

    return () => {
      requestId.current += 1;
    };
  }, []);

  // Manual refresh
  const refreshStats = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setIsRefreshing(true);
    setError("");

    try {
      const response = await getDashboardStats();

      if (currentRequest !== requestId.current) {
        return;
      }

      setStats(response.data);
    } catch (error) {
      if (currentRequest !== requestId.current) {
        return;
      }

      setError(getApiError(error));
    } finally {
      if (currentRequest === requestId.current) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  return {
    stats,
    isLoading,
    isRefreshing,
    error,
    refreshStats,
  };
}