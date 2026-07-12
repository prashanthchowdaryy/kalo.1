import { apiClient } from "./client.js";

export const mealService = {
  list: (filters = {}) => apiClient.get("/meals", filters),
  get: (id) => apiClient.get(`/meals/${id}`),
  create: (data) => apiClient.post("/meals", data),
  update: (id, data) => apiClient.put(`/meals/${id}`, data),
  remove: (id) => apiClient.delete(`/meals/${id}`),
};
