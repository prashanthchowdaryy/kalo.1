import { apiClient } from "./client.js";

export const expenseService = {
  list: (filters = {}) => apiClient.get("/expenses", filters),
  get: (id) => apiClient.get(`/expenses/${id}`),
  create: (data) => apiClient.post("/expenses", data),
  update: (id, data) => apiClient.put(`/expenses/${id}`, data),
  remove: (id) => apiClient.delete(`/expenses/${id}`),
};
