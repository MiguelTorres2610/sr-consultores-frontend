/**
 * Puente entre la sesión del backend y el modelo de datos del frontend.
 *
 * El backend y el frontend no usan las mismas formas para un usuario:
 *
 *          BACKEND                        FRONTEND
 *   id     "c9e7ea99-8fb7-..."            "u1"
 *   rol    "GERENCIA"                     { roleId: "role1", role: "Gerencia" }
 *   avatar (no existe)                    "GD"
 *   color  (no existe)                    "#0EA5E9"
 *   perms  (no existe)                    { ...20 permisos... }
 *
 * El backend no necesita saber de avatares ni colores, así que no los manda.
 * Este archivo traduce: la sesión se valida contra la base de datos (email +
 * contraseña hasheada + firma JWT) y después se busca el usuario local con el
 * mismo email para completar lo que la API no devuelve.
 *
 * Los permisos NO se duplican: se toman de los roles que ya están definidos en
 * mockData. Hay una sola fuente de verdad para eso.
 */

import { ApiError, login as apiLogin, me as apiMe, type BackendUser } from "./api";
import type { DataState, User } from "../data/types";

const CLAVE_TOKEN = "srconsultores_token";
const CLAVE_USUARIO = "srconsultores_usuario";

/** Lo que devuelve `login()` al componente: el usuario local + el token. */
export type Sesion = {
  user: User;
  token: string;
};

// ------------------------------------------------------------
// Almacenamiento del navegador
// ------------------------------------------------------------

export function leerToken(): string | null {
  return window.localStorage.getItem(CLAVE_TOKEN);
}

export function guardarSesion(token: string, userId: string): void {
  window.localStorage.setItem(CLAVE_TOKEN, token);
  window.localStorage.setItem(CLAVE_USUARIO, userId);
}

export function borrarSesion(): void {
  window.localStorage.removeItem(CLAVE_TOKEN);
  window.localStorage.removeItem(CLAVE_USUARIO);
}

export function leerUserIdGuardado(): string | null {
  return window.localStorage.getItem(CLAVE_USUARIO);
}

// ------------------------------------------------------------
// Autenticación
// ------------------------------------------------------------

/**
 * Valida las credenciales contra el backend y devuelve el usuario local.
 *
 * El orden importa:
 *   1. La API confirma que la contraseña es correcta (bcrypt contra la base).
 *   2. Recién después se busca el usuario local con ese mismo email.
 *
 * Si el backend acepta el login pero el frontend no tiene ese email en sus
 * datos, es un desincronización entre los dos lados: se informa con un error
 * claro en vez de dejar al usuario sin sesión.
 */
export async function iniciarSesion(
  state: DataState,
  email: string,
  password: string,
): Promise<Sesion> {
  const sesion = await apiLogin(email.trim().toLowerCase(), password);

  const userLocal = buscarUsuarioLocal(state, sesion.user);

  guardarSesion(sesion.token, userLocal.id);

  return { user: userLocal, token: sesion.token };
}

/**
 * Comprueba que el token guardado siga siendo válido.
 *
 * Sirve para dos cosas:
 *   - Al recargar la página, recuperar la sesión sin pedir la contraseña.
 *   - Detectar tokens vencidos o usuarios que ya no existen.
 */
export async function revalidarSesion(state: DataState): Promise<Sesion | null> {
  const token = leerToken();
  const userId = leerUserIdGuardado();
  if (!token || !userId) return null;

  try {
    const usuarioBackend: BackendUser = await apiMe(token);
    const userLocal = buscarUsuarioLocal(state, usuarioBackend);
    return { user: userLocal, token };
  } catch {
    // Token vencido, alterado o usuario borrado: la sesión ya no sirve.
    borrarSesion();
    return null;
  }
}

// ------------------------------------------------------------
// Traducción
// ------------------------------------------------------------

/**
 * Busca el usuario del frontend que corresponde al que devolvió la API.
 *
 * La búsqueda es por email: es el único dato que existe en los dos lados con
 * el mismo formato.
 */
function buscarUsuarioLocal(state: DataState, usuarioBackend: BackendUser): User {
  const userLocal = state.users.find(
    (u) => u.email.toLowerCase() === usuarioBackend.email.toLowerCase(),
  );

  if (userLocal) return userLocal;

  throw new ApiError(
    `El backend reconoce a ${usuarioBackend.email}, pero el frontend no tiene ese usuario en sus datos. ` +
      `Revisá que el seed del backend y mockData.ts tengan los mismos correos.`,
    404,
    "USER_NOT_IN_FRONTEND",
  );
}