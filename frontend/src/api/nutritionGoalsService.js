import { apiClient } from "./client.js";

export const nutritionGoalsService = {
  get: () => apiClient.get("/nutrition-goals"),
  update: (data) => apiClient.put("/nutrition-goals", data),
};
