import api from "./client";

import type {
  IssueFilters,
  IssueListResponse,
  IssueResponse,
  CreateIssuePayload,
  UpdateIssuePayload,
  DeleteIssueResponse,
} from "../types/issue";

// Retrieve issues with filters and pagination
export async function getIssues(
  filters: IssueFilters = {}
): Promise<IssueListResponse> {
  const { data } = await api.get<IssueListResponse>(
    "/issues",
    {
      params: filters,
    }
  );

  return data;
}

// Retrieve a single issue
export async function getIssueById(
  issueId: string
): Promise<IssueResponse> {
  const { data } = await api.get<IssueResponse>(
    `/issues/${encodeURIComponent(issueId)}`
  );

  return data;
}

// Create a new issue
export async function createIssue(
  payload: CreateIssuePayload
): Promise<IssueResponse> {
  const { data } = await api.post<IssueResponse>(
    "/issues",
    payload
  );

  return data;
}

// Update an existing issue
export async function updateIssue(
  issueId: string,
  payload: UpdateIssuePayload
): Promise<IssueResponse> {
  const { data } = await api.patch<IssueResponse>(
    `/issues/${encodeURIComponent(issueId)}`,
    payload
  );

  return data;
}

// Delete an issue
export async function deleteIssue(
  issueId: string
): Promise<DeleteIssueResponse> {
  const { data } = await api.delete<DeleteIssueResponse>(
    `/issues/${encodeURIComponent(issueId)}`
  );

  return data;
}