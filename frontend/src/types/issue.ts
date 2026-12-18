export type IssueType =
  | "bug"
  | "task"
  | "feature";

export type IssueStatus =
  | "todo"
  | "in_progress"
  | "done";

export type IssuePriority =
  | "low"
  | "medium"
  | "high"
  | "critical";

export type IssueSortBy =
  | "createdAt"
  | "updatedAt"
  | "dueDate"
  | "title"
  | "priority";

export type SortOrder = "asc" | "desc";

export interface Issue {
  id: string;
  title: string;
  description: string;
  type: IssueType;
  status: IssueStatus;
  priority: IssuePriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateIssuePayload {
  title: string;
  description?: string;
  type?: IssueType;
  status?: IssueStatus;
  priority?: IssuePriority;
  dueDate?: string | null;
}

export type UpdateIssuePayload =
  Partial<CreateIssuePayload>;

export interface IssueFilters {
  page?: number;
  limit?: number;
  q?: string;
  type?: IssueType;
  status?: IssueStatus;
  priority?: IssuePriority;
  dueDateFrom?: string;
  dueDateTo?: string;
  sortBy?: IssueSortBy;
  order?: SortOrder;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface IssueListResponse {
  success: boolean;
  data: Issue[];
  pagination: Pagination;
}

export interface IssueResponse {
  success: boolean;
  message?: string;
  data: Issue;
}

export interface DeleteIssueResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
  };
}

export interface DashboardStats {
  total: number;

  byStatus: Record<IssueStatus, number>;

  byPriority: Record<IssuePriority, number>;

  byType: Record<IssueType, number>;

  overdue: number;
  dueSoon: number;
  completionRate: number;

  recentIssues: Issue[];
}

export interface DashboardStatsResponse {
  success: boolean;
  data: DashboardStats;
}