export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
}

export interface CsrfResponse extends ApiResponse {
  csrfToken: string;
}

export interface LoginResponse extends ApiResponse {
  user: User;
  csrfToken: string;
}

export interface RegisterResponse extends ApiResponse {
  user: User;
}

export interface ProfileResponse extends ApiResponse {
  user: User;
}

export interface ValidationError {
  field: string;
  message: string;
  source?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ValidationError[];
}