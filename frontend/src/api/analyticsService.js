import { apiClient } from "./client.js";

export const analyticsService = {
  daily: (date) => apiClient.get("/analytics/daily", { date }),
  weekly: (date) => apiClient.get("/analytics/weekly", { date }),
  monthly: (month) => apiClient.get("/analytics/monthly", { month }),
};
