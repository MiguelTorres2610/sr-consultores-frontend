// Hook de conveniencia: expone las reglas de acceso ya ligadas al estado
// actual y al usuario en sesión. Los componentes usan este hook en lugar de
// comparar roles directamente.
import { useMemo } from "react";
import { useData } from "@/features/system/context/DataContext";
import { useAuth } from "@/features/system/context/AuthContext";
import {
  accessGrantsForUser, canAccessProjectIn, canAccessResourceIn, canManageProjectIn,
  canReviewTaskIn, canSubmitTaskIn, canUpdateTaskIn, documentsForUser, emailsForUser,
  findRole, findUser, hasPermissionIn, logsForUser,
  meetingsForUser, minutesForUser, notificationsForUser, projectName, projectsForUser,
  reportsForUser, resourceName, roleOf, tasksForUser,
  unreadCount, userName, visitsForUser,
} from "@/features/system/security/accessControl";
import type {
  PermissionKey, ResourceType, RoleKey, Task,
} from "@/features/system/data/types";

export function useAccess() {
  const { state } = useData();
  const { user, role, hasPermission } = useAuth();
  const userId = user?.id ?? null;

  return useMemo(() => {
    const roleKey: RoleKey | null = role?.key ?? null;
    return {
      userId,
      roleKey,
      hasPermission: (permission: PermissionKey) => hasPermissionIn(state, userId, permission),
      canAccessProject: (projectId: string) => canAccessProjectIn(state, userId, projectId),
      canManageProject: (projectId: string) => canManageProjectIn(state, userId, projectId),
      canAccessResource: (type: ResourceType, resourceId: string) =>
        canAccessResourceIn(state, userId, type, resourceId),
      canUpdateTask: (task: Task) => canUpdateTaskIn(state, userId, task),
      canSubmitTask: (task: Task) => canSubmitTaskIn(state, userId, task),
      canReviewTask: (task: Task) => canReviewTaskIn(state, userId, task),
      // Colecciones ya filtradas para el usuario actual
      projects: projectsForUser(state, userId),
      tasks: tasksForUser(state, userId),
      meetings: meetingsForUser(state, userId),
      minutes: minutesForUser(state, userId),
      visits: visitsForUser(state, userId),
      logs: logsForUser(state, userId),
      documents: documentsForUser(state, userId),
      emails: emailsForUser(state, userId),
      reports: reportsForUser(state, userId),
      notifications: notificationsForUser(state, userId),
      accessGrants: accessGrantsForUser(state, userId),
      unread: unreadCount(state, userId),
      // Utilidades de presentación
      roleOfUser: (id: string) => roleOf(state, id),
      findUser: (id: string) => findUser(state, id),
      findRole: (id: string) => findRole(state, id),
      userName: (id: string) => userName(state, id),
      projectName: (id: string) => projectName(state, id),
      resourceName: (type: ResourceType, id: string) => resourceName(state, type, id),
      state,
      // Re-exporta el permiso del contexto (mismo estado, misma fuente)
      authHasPermission: hasPermission,
    };
  }, [state, userId, role, hasPermission]);
}
