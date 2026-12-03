import { getAuthToken } from "./auth";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";

export async function apiRequest(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const token = getAuthToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      body.error?.message || `Error ${res.status} al llamar a ${path}`,
    );
  }

  return res;
}

export async function apiGet(path: string): Promise<any> {
  const res = await apiRequest(path, { method: "GET" });
  return res.json();
}

export async function apiPost(path: string, body: any): Promise<any> {
  const res = await apiRequest(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
  return res.json();
}

export async function apiPatch(path: string, body: any): Promise<any> {
  const res = await apiRequest(path, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return res.json();
}

export async function apiDelete(path: string): Promise<any> {
  const res = await apiRequest(path, { method: "DELETE" });
  return res.json();
}
