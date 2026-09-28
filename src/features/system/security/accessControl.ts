// ============================================================
// REGLAS CENTRALIZADAS DE ACCESO
// Ningún componente debe hacer `if (role === "GERENTE")`.
// Toda decisión de visibilidad pasa por estas funciones (o por el hook useAccess).
//
// MODELO:
//   USUARIO -> ROL -> PERMISOS
//   USUARIO -> PROYECTOS ASIGNADOS (manager | members)
//   USUARIO -> TAREAS / REUNIONES / VISITAS (participación)
//   USUARIO -> ACCESOS ESPECÍFICOS (concedidos por un gerente)
// ============================================================
import type {
  DataState, PermissionKey, ResourceType, Role, User, Project, Task,
} from "@/features/system/data/types";

export function findUser(state: DataState, userId: string | null | undefined): User | null {
  if (!userId) return null;
  return state.users.find((u) => u.id === userId) || null;
}

export function findRole(state: DataState, roleId: string | null | undefined): Role | null {
  if (!roleId) return null;
  return state.roles.find((r) => r.id === roleId) || null;
}

export function roleOf(state: DataState, userId: string | null | undefined): Role | null {
  const user = findUser(state, userId);
  return findRole(state, user?.roleId);
}

export function isAdmin(state: DataState, userId: string | null | undefined): boolean {
  return roleOf(state, userId)?.key === "ADMIN";
}

/** ¿Tiene el rol el permiso solicitado? */
export function hasPermissionIn(
  state: DataState,
  userId: string | null | undefined,
  permission: PermissionKey
): boolean {
  return roleOf(state, userId)?.perms?.[permission] === true;
}

/** Acceso al proyecto: administrador | responsable | participante. */
export function canAccessProjectIn(
  state: DataState,
  userId: string | null | undefined,
  projectId: string
): boolean {
  if (!userId) return false;
  if (isAdmin(state, userId)) return true;
  const project = state.projects.find((p) => p.id === projectId);
  if (!project) return false;
  return project.manager === userId || project.members.includes(userId);
}

/** Gestión del proyecto: solo administrador o responsable. */
export function canManageProjectIn(
  state: DataState,
  userId: string | null | undefined,
  projectId: string
): boolean {
  if (!userId) return false;
  if (isAdmin(state, userId)) return true;
  return state.projects.find((p) => p.id === projectId)?.manager === userId;
}

export function activeGrant(
  state: DataState,
  userId: string | null | undefined,
  resourceType: ResourceType,
  resourceId: string
): boolean {
  if (!userId) return false;
  return state.accessGrants.some(
    (g) =>
      g.userId === userId &&
      g.resourceType === resourceType &&
      g.resourceId === resourceId &&
      g.status === "active"
  );
}

/**
 * Acceso a un recurso concreto.
 * Regla general: administrador | responsable del proyecto | participación directa
 * | acceso específico concedido (access_grant).
 */
export function canAccessResourceIn(
  state: DataState,
  userId: string | null | undefined,
  resourceType: ResourceType,
  resourceId: string
): boolean {
  if (!userId) return false;
  if (isAdmin(state, userId)) return true;
  if (activeGrant(state, userId, resourceType, resourceId)) return true;

  let projectId: string | undefined;

  switch (resourceType) {
    case "MEETING": {
      const meeting = state.meetings.find((m) => m.id === resourceId);
      if (!meeting) return false;
      if (!canManageProjectIn(state, userId, meeting.project)) {
        if (!meeting.participants.includes(userId)) return false;
      }
      projectId = meeting.project;
      break;
    }
    case "ACTA": {
      const minute = state.minutes.find((m) => m.id === resourceId);
      if (!minute) return false;
      if (canManageProjectIn(state, userId, minute.project)) {
        projectId = minute.project;
        break;
      }
      // Acta ligada a una reunión: solo quienes participaron (o tienen acceso concedido).
      if (minute.meetingId) {
        const meeting = state.meetings.find((m) => m.id === minute.meetingId);
        if (!meeting || !meeting.participants.includes(userId)) return false;
        projectId = minute.project;
        break;
      }
      projectId = minute.project;
      break;
    }
    case "VISIT": {
      const visit = state.fieldVisits.find((v) => v.id === resourceId);
      if (!visit) return false;
      const participates =
        visit.responsible === userId || visit.participants.includes(userId);
      if (!canManageProjectIn(state, userId, visit.project) && !participates) return false;
      projectId = visit.project;
      break;
    }
    case "REPORT": {
      const report = state.reports.find((r) => r.id === resourceId);
      if (!report) return false;
      projectId = report.project;
      break;
    }
    case "LOG": {
      const log = state.logEntries.find((l) => l.id === resourceId);
      if (!log) return false;
      projectId = log.project;
      break;
    }
    case "DOCUMENT": {
      const doc = state.documents.find((d) => d.id === resourceId);
      if (!doc) return false;
      projectId = doc.project;
      break;
    }
  }

  if (!projectId) return false;
  return canAccessProjectIn(state, userId, projectId);
}

/** Proyectos visibles para el usuario. */
export function projectsForUser(state: DataState, userId: string | null | undefined): Project[] {
  return state.projects.filter((p) => canAccessProjectIn(state, userId, p.id));
}

/** Reuniones visibles (participante, responsable o acceso concedido). */
export function meetingsForUser(state: DataState, userId: string | null | undefined) {
  return state.meetings.filter((m) => canAccessResourceIn(state, userId, "MEETING", m.id));
}

/** Actas visibles. */
export function minutesForUser(state: DataState, userId: string | null | undefined) {
  return state.minutes.filter((m) => canAccessResourceIn(state, userId, "ACTA", m.id));
}

/** Visitas de campo visibles. */
export function visitsForUser(state: DataState, userId: string | null | undefined) {
  return state.fieldVisits.filter((v) => canAccessResourceIn(state, userId, "VISIT", v.id));
}

/**
 * Tareas visibles:
 *  - administrador: todas
 *  - gerente: tareas de sus proyectos (como responsable) o asignadas a él
 *  - especialista: solo sus tareas
 */
export function tasksForUser(state: DataState, userId: string | null | undefined): Task[] {
  if (!userId) return [];
  if (isAdmin(state, userId)) return state.tasks;
  return state.tasks.filter(
    (t) => t.assignee === userId || canManageProjectIn(state, userId, t.project)
  );
}

/** El usuario puede actualizar el estado de esta tarea. */
export function canUpdateTaskIn(
  state: DataState,
  userId: string | null | undefined,
  task: Task
): boolean {
  if (!userId) return false;
  if (isAdmin(state, userId)) return true;
  if (hasPermissionIn(state, userId, "TASK_UPDATE") && canManageProjectIn(state, userId, task.project)) {
    return true;
  }
  return task.assignee === userId && hasPermissionIn(state, userId, "TASK_UPDATE_OWN");
}

export function notificationsForUser(state: DataState, userId: string | null | undefined) {
  return state.notifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function unreadCount(state: DataState, userId: string | null | undefined): number {
  return notificationsForUser(state, userId).filter((n) => !n.read).length;
}

/** Accesos concedidos (visibles para el gerente/admin, o los propios del usuario). */
export function accessGrantsForUser(state: DataState, userId: string | null | undefined) {
  if (!userId) return [];
  if (isAdmin(state, userId) || hasPermissionIn(state, userId, "ACCESS_GRANT")) {
    return state.accessGrants;
  }
  return state.accessGrants.filter((g) => g.userId === userId);
}

export function userName(state: DataState, userId: string): string {
  return state.users.find((u) => u.id === userId)?.name || "—";
}

export function projectName(state: DataState, projectId: string): string {
  return state.projects.find((p) => p.id === projectId)?.name || "—";
}

/** Nombre legible de un recurso (para la tabla de Accesos y las notificaciones). */
export function resourceName(state: DataState, type: ResourceType, id: string): string {
  switch (type) {
    case "MEETING": {
      const m = state.meetings.find((x) => x.id === id);
      return m ? `Reunión: ${m.topic}` : "Reunión";
    }
    case "ACTA": {
      const m = state.minutes.find((x) => x.id === id);
      return m ? `Acta del ${m.date}` : "Acta";
    }
    case "VISIT": {
      const v = state.fieldVisits.find((x) => x.id === id);
      return v ? `Visita: ${v.location}` : "Visita";
    }
    case "REPORT": {
      const r = state.reports.find((x) => x.id === id);
      return r ? r.title : "Informe";
    }
    case "LOG": {
      const l = state.logEntries.find((x) => x.id === id);
      return l ? `Bitácora ${l.reportNumber || ""}`.trim() : "Bitácora";
    }
    case "DOCUMENT": {
      const d = state.documents.find((x) => x.id === id);
      return d ? d.name : "Documento";
    }
  }
}
