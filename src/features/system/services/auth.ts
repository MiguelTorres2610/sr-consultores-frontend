import { apiPost } from "./api";

export async function login(email: string, password: string): Promise<{ token: string; user: { id: string; name: string; email: string; role: string } }> {
  const res = await apiPost("/auth/login", { email, password });
  return res;
}

export function getAuthToken(): string | null {
  if (typeof localStorage === "undefined") return null;
  return localStorage.getItem("sr_token");
}

export function setAuthToken(token: string): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem("sr_token", token);
}

export function removeAuthToken(): void {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem("sr_token");
}

export function logout(): void {
  removeAuthToken();
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem("sr_user");
}

export function getCurrentUser(): { id: string; name: string; email: string; role: string } | null {
  if (typeof localStorage === "undefined") return null;
  const raw = localStorage.getItem("sr_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setCurrentUser(user: { id: string; name: string; email: string; role: string }): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem("sr_user", JSON.stringify(user));
}
