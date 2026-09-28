// Sesión del prototipo (NO es autenticación real: solo guarda el usuario
// demostración activo en localStorage para que sobreviva a un refresco).
import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";
import { useData } from "@/features/system/context/DataContext";
import { getItem, setItem, removeItem, STORAGE_KEYS } from "@/features/system/services/localStorageService";
import { findRole, findUser, hasPermissionIn } from "@/features/system/security/accessControl";
import type { PermissionKey, Role, User } from "@/features/system/data/types";

interface AuthContextType {
  user: User | null;
  role: Role | null;
  login: (userId: string) => void;
  logout: () => void;
  switchUser: (userId: string) => void;
  hasPermission: (permission: PermissionKey) => boolean;
  updateUserRole: (userId: string, roleId: string) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { state, saveUser } = useData();
  const [currentUserId, setUserId] = useState<string | null>(() =>
    getItem<string | null>(STORAGE_KEYS.currentUser, null)
  );

  // Persistir la sesión demo (sustituir por JWT en la fase de backend).
  useEffect(() => {
    if (currentUserId) setItem(STORAGE_KEYS.currentUser, currentUserId);
    else removeItem(STORAGE_KEYS.currentUser);
  }, [currentUserId]);

  const user = findUser(state, currentUserId);
  const role = findRole(state, user?.roleId);

  const login = useCallback((userId: string) => setUserId(userId), []);
  const switchUser = useCallback((userId: string) => setUserId(userId), []);
  const logout = useCallback(() => setUserId(null), []);

  const hasPermission = useCallback(
    (permission: PermissionKey) => hasPermissionIn(state, currentUserId, permission),
    [state, currentUserId]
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
    [state, saveUser]
  );

  const value = useMemo<AuthContextType>(
    () => ({ user, role, login, logout, switchUser, hasPermission, updateUserRole }),
    [user, role, login, logout, switchUser, hasPermission, updateUserRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useLocalStorageUser(): [string | null, (id: string | null) => void] {
  const stored = getItem<string | null>(STORAGE_KEYS.currentUser, null);
  const set = useCallback((id: string | null) => {
    if (id) setItem(STORAGE_KEYS.currentUser, id);
    else removeItem(STORAGE_KEYS.currentUser);
    // La lectura se hace en cada render; forzar recarga simple del valor.
    window.dispatchEvent(new Event("sr-user-changed"));
  }, []);
  return [stored, set];
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
