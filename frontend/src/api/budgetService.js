import { apiClient } from "./client.js";

export const budgetService = {
  get: () => apiClient.get("/budgets"),
  update: (data) => apiClient.put("/budgets", data),
};
