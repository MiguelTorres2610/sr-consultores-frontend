// Sesión del usuario.
//
// El login es REAL: las credenciales se validan contra el backend, que compara
// el hash bcrypt guardado en PostgreSQL y devuelve un JWT. El token queda en
// localStorage para que la sesión sobreviva al refresh.
//
// Lo que sigue siendo del prototipo: los datos de negocio (proyectos, tareas,
// informes) siguen en localStorage, y la información de presentación del
// usuario (avatar, color, permisos) se toma del frontend, no de la API.
import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";
import { useData } from "@/features/system/context/DataContext";
import { findRole, findUser, hasPermissionIn } from "@/features/system/security/accessControl";
import type { PermissionKey, Role, User } from "@/features/system/data/types";
import {
  borrarSesion, iniciarSesion, leerUserIdGuardado, revalidarSesion,
} from "@/features/system/services/authService";

interface AuthContextType {
  user: User | null;
  role: Role | null;
  /** Valida contra el backend. Devuelve true si la sesión quedó abierta. */
  login: (email: string, password: string) => Promise<boolean>;
  /** Mensaje del último error de login, o null si no hubo. */
  loginError: string | null;
  logout: () => void;
  switchUser: (userId: string) => void;
  hasPermission: (permission: PermissionKey) => boolean;
  updateUserRole: (userId: string, roleId: string) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { state, saveUser } = useData();
  const [currentUserId, setUserId] = useState<string | null>(leerUserIdGuardado());
  const [loginError, setLoginError] = useState<string | null>(null);

  const user = findUser(state, currentUserId);
  const role = findRole(state, user?.roleId);

  // Al recargar la página, el token sigue en localStorage pero hay que
  // comprobar que siga siendo válido antes de dar por abierta la sesión.
  useEffect(() => {
    if (!currentUserId) return;

    let vigente = true;
    void (async () => {
      const sesion = await revalidarSesion(state);
      if (!vigente) return;
      if (!sesion) {
        setUserId(null);
      }
    })();

    return () => {
      vigente = false;
    };
  }, [currentUserId, state]);

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setLoginError(null);
      try {
        const sesion = await iniciarSesion(state, email, password);
        setUserId(sesion.user.id);
        return true;
      } catch (error) {
        setLoginError(error instanceof Error ? error.message : "No se pudo iniciar sesión.");
        return false;
      }
    },
    [state],
  );

  const logout = useCallback(() => {
    borrarSesion();
    setUserId(null);
  }, []);

  // Cambio de usuario sin contraseña: solo para poder recorrer los roles
  // durante las pruebas. No cambia el estado en el backend.
  const switchUser = useCallback((userId: string) => setUserId(userId), []);

  const hasPermission = useCallback(
    (permission: PermissionKey) => hasPermissionIn(state, currentUserId, permission),
    [state, currentUserId],
  );

  const updateUserRole = useCallback(
    (userId: string, roleId: string) => {
      const target = findUser(state, userId);
      if (!target) return;
      saveUser({
        ...target,
        roleId,
        role: findRole(state, roleId)?.name ?? target.role,
      });
    },
    [state, saveUser],
  );

  const value = useMemo<AuthContextType>(
    () => ({ user, role, login, loginError, logout, switchUser, hasPermission, updateUserRole }),
    [user, role, login, loginError, logout, switchUser, hasPermission, updateUserRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}