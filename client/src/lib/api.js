const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("bookmyticket_token");
  const headers = new Headers(options.headers ?? {});

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type") ?? "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const error = new Error(data?.message ?? "Request failed.");
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export { API_URL };
