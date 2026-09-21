import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { users as mockUsers, roles as mockRoles } from "@/features/system/data/mockData"

interface Role {
  id: string
  name: string
  description: string
  permissions: number
  perms: Record<string, boolean>
}

interface User {
  id: string
  name: string
  email: string
  roleId: string
  avatar: string
  status: string
  color: string
}

interface AuthContextType {
  user: User | null
  role: Role | null
  login: (userId: string) => void
  logout: () => void
  hasPermission: (perm: string) => boolean
  updateUserRole: (userId: string, roleId: string) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

const ALL_PERMS = [
  "Ver proyectos", "Crear proyectos", "Editar proyectos", "Eliminar proyectos",
  "Ver tareas", "Crear tareas", "Asignar tareas", "Editar tareas",
  "Ver informes", "Crear informes", "Revisar informes", "Aprobar informes",
  "Gestionar documentos", "Ver bitácoras", "Crear bitácoras",
  "Ver reuniones", "Crear reuniones", "Ver visitas", "Crear visitas",
  "Ver correos", "Registrar correos", "Gestionar usuarios", "Gestionar roles", "Configuración",
]

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [rolesState, setRolesState] = useState<Role[]>(mockRoles as Role[])

  const usersWithRoleId = mockUsers.map((u, i) => ({
    ...u,
    roleId: i === 0 ? "role1" : i < 3 ? "role2" : "role3",
  })) as User[]

  const [usersState] = useState<User[]>(usersWithRoleId)

  const user = usersState.find((u) => u.id === currentUserId) || null
  const role = user ? rolesState.find((r) => r.id === user.roleId) || null : null

  const login = useCallback((userId: string) => {
    setCurrentUserId(userId)
  }, [])

  const logout = useCallback(() => {
    setCurrentUserId(null)
  }, [])

  const hasPermission = useCallback(
    (perm: string) => {
      if (!role) return false
      return role.perms[perm] === true
    },
    [role]
  )

  const updateUserRole = useCallback((userId: string, roleId: string) => {
    setRolesState((prev) => prev)
  }, [])

  return (
    <AuthContext.Provider value={{ user, role, login, logout, hasPermission, updateUserRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
