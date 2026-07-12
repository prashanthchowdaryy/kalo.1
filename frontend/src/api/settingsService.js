import { apiClient } from "./client.js";

export const settingsService = {
  get: () => apiClient.get("/settings"),
  update: (data) => apiClient.put("/settings", data),
};
