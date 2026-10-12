/**
 * Cliente HTTP del backend.
 *
 * Es el único lugar del frontend que sabe que existe una API y en qué puerto
 * está. Si algún día el backend cambia de dirección, se cambia acá y nada más.
 */

// Puerto 3001 = el que define `PORT` en server/.env del backend.
const API_BASE = "http://localhost:3001";

/** Dato que devuelve `POST /auth/login` del backend. */
export type BackendUser = {
  id: string;
  name: string;
  email: string;
  /** Nombre del rol tal como está en la base: "GERENCIA", "ESPECIALISTA", ... */
  role: string;
};

export type BackendSession = {
  token: string;
  user: BackendUser;
};

/** Error de la API con el mensaje que manda el backend. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/**
 * Ejecuta una petición al backend y traduce la respuesta.
 *
 * `fetch` no lanza error cuando el servidor responde 401: solo entrega el
 * cuerpo. Por eso hay que mirar `response.ok` a mano.
 */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    // fetch solo falla así cuando no hay conexión: el servidor está apagado,
    // se cerró el navegador, o el puerto no es el correcto.
    throw new ApiError(
      "No se pudo conectar con el servidor. ¿Está el backend corriendo en el puerto 3001?",
      0,
      "NETWORK_ERROR",
    );
  }

  const cuerpo = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      cuerpo?.error?.message ?? "Ocurrió un error inesperado.",
      response.status,
      cuerpo?.error?.code ?? "UNKNOWN_ERROR",
    );
  }

  return cuerpo as T;
}

/** `POST /auth/login` → token + datos del usuario. */
export function login(email: string, password: string): Promise<BackendSession> {
  return request<BackendSession>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

/** `GET /auth/me` → el usuario del token. */
export function me(token: string): Promise<BackendUser> {
  return request<BackendUser>("/auth/me", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
}

/** `GET /health/db` → sirve para comprobar que el backend responde. */
export function checkHealth(): Promise<{ status: string; database: string }> {
  return request<{ status: string; database: string }>("/health/db");
}