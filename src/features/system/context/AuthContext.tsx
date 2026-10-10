// Sesión del prototipo (NO es autenticación real: solo guarda el usuario
// demostración activo en memoria; se pierde al recargar).
import {
  createContext, useCallback, useContext, useMemo, useState, type ReactNode,
} from "react";
import { useData } from "@/features/system/context/DataContext";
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
  const [currentUserId, setUserId] = useState<string | null>(null);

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

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
