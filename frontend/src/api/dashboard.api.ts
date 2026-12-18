import api from "./client";

import type {
  DashboardStatsResponse,
} from "../types/issue";

// Retrieve authenticated user's dashboard statistics
export async function getDashboardStats():
  Promise<DashboardStatsResponse> {
  const { data } =
    await api.get<DashboardStatsResponse>(
      "/dashboard/stats"
    );

  return data;
}