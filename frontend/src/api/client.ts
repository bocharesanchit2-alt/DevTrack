import axios from "axios";

import type {
  ApiErrorResponse,
  CsrfResponse,
} from "../types/auth";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api/v1";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

let csrfToken: string | null = null;

let csrfRequest: Promise<string> | null = null;

export function setCsrfToken(token: string | null) {
  csrfToken = token;
}

export function clearCsrfToken() {
  csrfToken = null;
}

export async function initializeCsrf(): Promise<string> {
  if (csrfToken) {
    return csrfToken;
  }

  if (!csrfRequest) {
    csrfRequest = api
      .get<CsrfResponse>("/auth/csrf")
      .then(({ data }) => {
        if (
          typeof data.csrfToken !== "string" ||
          !/^[a-f0-9]{64}$/.test(data.csrfToken)
        ) {
          throw new Error("Invalid security token received");
        }

        csrfToken = data.csrfToken;

        return data.csrfToken;
      })
      .finally(() => {
        csrfRequest = null;
      });
  }

  return csrfRequest;
}

api.interceptors.request.use(async (config) => {
  const method = config.method?.toUpperCase() || "GET";

  const protectedMethods = [
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
  ];

  if (protectedMethods.includes(method)) {
    const token = await initializeCsrf();

    config.headers.set("X-CSRF-Token", token);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      if (
        error.response?.status === 401 ||
        (
          error.response?.status === 403 &&
          error.response.data?.message ===
            "Invalid or missing CSRF token"
        )
      ) {
        clearCsrfToken();
      }
    }

    return Promise.reject(error);
  }
);

export function getApiError(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (
      error.code === "ECONNABORTED" ||
      error.code === "ETIMEDOUT"
    ) {
      return "The request timed out. Please try again.";
    }

    if (!error.response) {
      return "Unable to connect to the server. Please try again.";
    }

    if (error.response.status === 429) {
      return "Too many requests. Please try again later.";
    }

    const validationErrors = error.response.data?.errors;

    if (validationErrors?.length) {
      return validationErrors
        .map((item) => item.message)
        .join(". ");
    }

    return (
      error.response.data?.message ||
      "Something went wrong. Please try again."
    );
  }

  return "An unexpected error occurred.";
}

export default api;