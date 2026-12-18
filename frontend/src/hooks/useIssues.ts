import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { getIssues } from "../api/issue.api";
import { getApiError } from "../api/client";

import type {
  Issue,
  IssueFilters,
  IssueType,
  Pagination,
  IssueListResponse,
} from "../types/issue";

const DEFAULT_FILTERS: IssueFilters = {
  page: 1,
  limit: 10,
  sortBy: "updatedAt",
  order: "desc",
};

const INITIAL_PAGINATION: Pagination = {
  page: 1,
  limit: 10,
  total: 0,
  pages: 0,
};

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50];

const MAX_PAGE = 10000;

export function useIssues(initialType?: IssueType) {
  const [issues, setIssues] = useState<Issue[]>([]);

  const [filters, setFilters] =
    useState<IssueFilters>(() => ({
      ...DEFAULT_FILTERS,
      type: initialType,
    }));

  const [pagination, setPagination] =
    useState<Pagination>(INITIAL_PAGINATION);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isRefreshing, setIsRefreshing] =
    useState(false);

  const [error, setError] = useState("");

  // Prevent outdated responses from changing state
  const requestId = useRef(0);

  // Handle successful API responses
  const handleResponse = useCallback(
    (
      response: IssueListResponse,
      requestedFilters: IssueFilters,
      currentRequest: number
    ) => {
      if (
        currentRequest !== requestId.current
      ) {
        return;
      }

      const requestedPage =
        requestedFilters.page ?? 1;

      const lastAvailablePage = Math.max(
        1,
        response.pagination.pages
      );

      // Recover if the current page no longer exists
      if (
        requestedPage > lastAvailablePage
      ) {
        requestId.current += 1;

        setIsLoading(true);
        setIsRefreshing(false);
        setError("");

        setFilters((previous) => ({
          ...previous,
          page: lastAvailablePage,
        }));

        return;
      }

      setIssues(response.data);
      setPagination(response.pagination);
      setError("");
    },
    []
  );

  // Fetch issues whenever filters or pagination change
  useEffect(() => {
    const currentRequest =
      ++requestId.current;

    getIssues(filters)
      .then((response) => {
        handleResponse(
          response,
          filters,
          currentRequest
        );
      })
      .catch((error: unknown) => {
        if (
          currentRequest !== requestId.current
        ) {
          return;
        }

        setError(getApiError(error));
      })
      .finally(() => {
        if (
          currentRequest === requestId.current
        ) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      });

    return () => {
      requestId.current += 1;
    };
  }, [filters, handleResponse]);

  // Update search, filters and sorting
  const updateFilters = useCallback(
    (updates: Partial<IssueFilters>) => {
      requestId.current += 1;

      setIsLoading(true);
      setIsRefreshing(false);
      setError("");

      setFilters((previous) => ({
        ...previous,
        ...updates,

        // Preserve selected sidebar category
        ...(initialType
          ? { type: initialType }
          : {}),

        // Reset pagination
        page: 1,
      }));
    },
    [initialType]
  );

  // Change the current page
  const changePage = useCallback(
    (page: number) => {
      if (
        !Number.isInteger(page) ||
        page < 1 ||
        page > MAX_PAGE ||
        page > Math.max(1, pagination.pages) ||
        page === (filters.page ?? 1)
      ) {
        return;
      }

      requestId.current += 1;

      setIsLoading(true);
      setIsRefreshing(false);
      setError("");

      setFilters((previous) => ({
        ...previous,
        page,
      }));
    },
    [filters.page, pagination.pages]
  );

  // Change the number of issues per page
  const changeLimit = useCallback(
    (limit: number) => {
      if (
        !Number.isInteger(limit) ||
        !PAGE_SIZE_OPTIONS.includes(limit) ||
        limit === filters.limit
      ) {
        return;
      }

      updateFilters({
        limit,
      });
    },
    [filters.limit, updateFilters]
  );

  // Reset all filters while preserving issue category
  const resetFilters = useCallback(() => {
    requestId.current += 1;

    setIsLoading(true);
    setIsRefreshing(false);
    setError("");

    setFilters({
      ...DEFAULT_FILTERS,
      type: initialType,
    });
  }, [initialType]);

  // Manually refresh the current issue list
  const refreshIssues = useCallback(
    async (): Promise<void> => {
      const currentRequest =
        ++requestId.current;

      setIsRefreshing(true);
      setError("");

      try {
        const response = await getIssues(
          filters
        );

        handleResponse(
          response,
          filters,
          currentRequest
        );
      } catch (error: unknown) {
        if (
          currentRequest !== requestId.current
        ) {
          return;
        }

        setError(getApiError(error));
      } finally {
        if (
          currentRequest === requestId.current
        ) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [filters, handleResponse]
  );

  return {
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
  };
}