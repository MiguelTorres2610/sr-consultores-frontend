// ============================================================
// REGLAS CENTRALIZADAS DE ACCESO
// Ningún componente debe hacer `if (role === "GERENCIA")`.
// Toda decisión de visibilidad pasa por estas funciones (o por el hook useAccess).
//
// MODELO:
//   USUARIO -> ROL -> PERMISOS
//   USUARIO -> PROYECTOS ASIGNADOS (manager | members)
//   USUARIO -> TAREAS / REUNIONES / VISITAS (participación)
//   USUARIO -> ACCESOS ESPECÍFICOS (concedidos por Gerencia)
//
// ROLES:
//   GERENCIA / GERENCIA_ADM: gestionan proyectos, asignan y revisan tareas.
//   ESPECIALISTA: solo sus proyectos y sus tareas asignadas.
//   ARCHIVO: ve todos los proyectos (lectura) y crea documentación;
//            NO gestiona tareas.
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

/** ¿Tiene el rol el permiso solicitado? */
export function hasPermissionIn(
  state: DataState,
  userId: string | null | undefined,
  permission: PermissionKey
): boolean {
  return roleOf(state, userId)?.perms?.[permission] === true;
}

/** Acceso al proyecto: permiso global | responsable | participante. */
export function canAccessProjectIn(
  state: DataState,
  userId: string | null | undefined,
  projectId: string
): boolean {
  if (!userId) return false;
  if (hasPermissionIn(state, userId, "PROJECT_VIEW_ALL")) return true;
  const project = state.projects.find((p) => p.id === projectId);
  if (!project) return false;
  return project.manager === userId || project.members.includes(userId);
}

/** Gestión del proyecto: solo el responsable (Gerencia). */
export function canManageProjectIn(
  state: DataState,
  userId: string | null | undefined,
  projectId: string
): boolean {
  if (!userId) return false;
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
 * Regla general: participación | acceso específico concedido (access_grant)
 * | responsabilidad del proyecto.
 */
export function canAccessResourceIn(
  state: DataState,
  userId: string | null | undefined,
  resourceType: ResourceType,
  resourceId: string
): boolean {
  if (!userId) return false;
  if (activeGrant(state, userId, resourceType, resourceId)) return true;

  let projectId: string | undefined;

  switch (resourceType) {
    case "MEETING": {
      const meeting = state.meetings.find((m) => m.id === resourceId);
      if (!meeting) return false;
      // Con PROJECT_VIEW_ALL (Gerencia/Archivo) se ve por proyecto, no por participación.
      if (!hasPermissionIn(state, userId, "PROJECT_VIEW_ALL")) {
        if (!canManageProjectIn(state, userId, meeting.project)) {
          if (!meeting.participants.includes(userId)) return false;
        }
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
      if (hasPermissionIn(state, userId, "PROJECT_VIEW_ALL")) {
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
      if (
        !hasPermissionIn(state, userId, "PROJECT_VIEW_ALL") &&
        !canManageProjectIn(state, userId, visit.project) &&
        !participates
      ) return false;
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

/** Bitácoras visibles (proyectos accesibles). */
export function logsForUser(state: DataState, userId: string | null | undefined) {
  return state.logEntries.filter((l) => canAccessProjectIn(state, userId, l.project));
}

/** Documentos visibles (proyectos accesibles). */
export function documentsForUser(state: DataState, userId: string | null | undefined) {
  return state.documents.filter((d) => canAccessProjectIn(state, userId, d.project));
}

/** Correos registrados visibles (proyectos accesibles). */
export function emailsForUser(state: DataState, userId: string | null | undefined) {
  return state.emails.filter((e) => canAccessProjectIn(state, userId, e.project));
}

/** Informes visibles (proyectos accesibles). */
export function reportsForUser(state: DataState, userId: string | null | undefined) {
  return state.reports.filter((r) => canAccessProjectIn(state, userId, r.project));
}

/**
 * Tareas visibles:
 *  - Gerencia / Gerencia adm. (PROJECT_VIEW_ALL): todas.
 *  - Especialista: solo sus tareas asignadas (o las de proyectos que gestione).
 *  - Archivo: todas en solo lectura (TASK_VIEW + PROJECT_VIEW_ALL); no puede
 *    editar ni crear tareas, solo consultar la información de los especialistas.
 */
export function tasksForUser(state: DataState, userId: string | null | undefined): Task[] {
  if (!userId) return [];
  if (hasPermissionIn(state, userId, "PROJECT_VIEW_ALL")) return state.tasks;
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
  if (hasPermissionIn(state, userId, "TASK_UPDATE")) {
    // Gerencia: responsable del proyecto o visión global.
    if (canManageProjectIn(state, userId, task.project)) return true;
    if (hasPermissionIn(state, userId, "PROJECT_VIEW_ALL")) return true;
  }
  return task.assignee === userId && hasPermissionIn(state, userId, "TASK_UPDATE_OWN");
}

// ------------------------------------------------------------
// FLUJO TIPO CLASSROOM
//   assigned → submitted → approved | returned
// ------------------------------------------------------------

/** Solo el asignado puede "Entregar" la tarea (y solo si aún no está entregada). */
export function canSubmitTaskIn(
  state: DataState,
  userId: string | null | undefined,
  task: Task
): boolean {
  if (!userId) return false;
  if (task.status !== "assigned" && task.status !== "returned") {
    return false;
  }
  return task.assignee === userId && hasPermissionIn(state, userId, "TASK_UPDATE_OWN");
}

/** Solo Gerencia puede Aprobar / Devolver una tarea entregada. */
export function canReviewTaskIn(
  state: DataState,
  userId: string | null | undefined,
  task: Task
): boolean {
  if (!userId) return false;
  if (task.status !== "submitted") return false;
  if (!hasPermissionIn(state, userId, "TASK_UPDATE")) return false;
  // Responsable del proyecto o visión global (Gerencia).
  return (
    canManageProjectIn(state, userId, task.project) ||
    hasPermissionIn(state, userId, "PROJECT_VIEW_ALL")
  );
}

/** Badge de atrasada: pasó la fecha límite y no está aprobada. */
export function isOverdueTask(task: Task): boolean {
  if (task.status === "approved") return false;
  const today = new Date().toISOString().slice(0, 10);
  return !!task.dueDate && task.dueDate < today;
}

export function notificationsForUser(state: DataState, userId: string | null | undefined) {
  return state.notifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function unreadCount(state: DataState, userId: string | null | undefined): number {
  return notificationsForUser(state, userId).filter((n) => !n.read).length;
}

/** Accesos concedidos (visibles para quien gestiona accesos, o los propios). */
export function accessGrantsForUser(state: DataState, userId: string | null | undefined) {
  if (!userId) return [];
  if (hasPermissionIn(state, userId, "ACCESS_GRANT")) {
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
