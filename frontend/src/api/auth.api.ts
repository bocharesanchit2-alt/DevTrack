import api, {
  initializeCsrf,
  setCsrfToken,
  clearCsrfToken,
} from "./client";

import type {
  ApiResponse,
  LoginCredentials,
  LoginResponse,
  RegisterCredentials,
  RegisterResponse,
  ProfileResponse,
} from "../types/auth";

export async function registerUser(
  credentials: RegisterCredentials
): Promise<RegisterResponse> {
  await initializeCsrf();

  const { data } = await api.post<RegisterResponse>(
    "/auth/register",
    credentials
  );

  return data;
}

export async function loginUser(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  await initializeCsrf();

  const { data } = await api.post<LoginResponse>(
    "/auth/login",
    credentials
  );

  // Update the CSRF token after session regeneration.
  setCsrfToken(data.csrfToken);

  return data;
}

export async function getCurrentUser(): Promise<ProfileResponse> {
  const { data } = await api.get<ProfileResponse>(
    "/auth/me"
  );

  return data;
}

export async function logoutUser(): Promise<ApiResponse> {
  const { data } = await api.post<ApiResponse>(
    "/auth/logout"
  );

  clearCsrfToken();

  return data;
}