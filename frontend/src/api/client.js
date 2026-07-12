// Centralized API client. No component talks to fetch() directly — every
// request goes through this file so the base URL, headers, and error
// shape are defined in exactly one place.

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

/**
 * Thrown for any non-2xx response. Carries the server's error message
 * (from the consistent { error: { message, details } } shape) so callers
 * can show it via the existing toast system.
 */
export class ApiClientError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = "GET", body, query } = {}) {
  let url = `${BASE_URL}${path}`;
  if (query && Object.keys(query).length) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "") params.set(k, v);
    }
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new ApiClientError("Couldn't reach the server. Check your connection and try again.", 0, null);
  }

  if (res.status === 204) return null;

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    // no body / not JSON
  }

  if (!res.ok) {
    const message = payload?.error?.message || "Something went wrong. Please try again.";
    throw new ApiClientError(message, res.status, payload?.error?.details);
  }

  return payload?.data;
}

export const apiClient = {
  get: (path, query) => request(path, { method: "GET", query }),
  post: (path, body) => request(path, { method: "POST", body }),
  put: (path, body) => request(path, { method: "PUT", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};
