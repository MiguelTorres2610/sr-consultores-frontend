// ============================================================
// DataContext: única fuente de datos en memoria + persistencia.
// Los componentes NUNCA tocan localStorage directamente: usan este contexto
// (o los servicios), de modo que sustituirlo por una API REST no obliga a
// reescribir las páginas.
// ============================================================
import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
  type ReactNode,
} from "react";
import type {
  AppNotification, AccessGrant, CollectionKey, DataState, Meeting, Minute, Project,
  Task, TaskAttachment, TaskEvent, User,
} from "@/features/system/data/types";
import { loadAll, newId, persistAll } from "@/features/system/services/repository";

interface DataContextValue {
  state: DataState;
  update: <K extends CollectionKey>(
    key: K,
    value: DataState[K] | ((prev: DataState[K]) => DataState[K])
  ) => void;
  // Acciones de dominio (simulan llamadas a la API futura)
  saveProject: (project: Project) => void;
  /** actorId: quién realiza la acción (para no notificarse a sí mismo). */
  saveTask: (task: Task, actorId?: string) => void;
  /** Adjunta un archivo a la entrega de la tarea. */
  addTaskAttachment: (taskId: string, attachment: Omit<TaskAttachment, "id">, actorId: string) => void;
  /** Elimina un adjunto de la entrega. */
  removeTaskAttachment: (taskId: string, attachmentId: string, actorId: string) => void;
  saveMeeting: (meeting: Meeting) => void;
  saveMinute: (minute: Minute) => void;
  saveUser: (user: User) => void;
  notify: (notification: Omit<AppNotification, "id" | "date" | "read">) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  grantAccess: (input: {
    userId: string;
    resourceType: AccessGrant["resourceType"];
    resourceId: string;
    projectId?: string;
    grantedBy: string;
    date?: string;
    reason?: string;
    message: string;
  }) => void;
  revokeAccess: (grantId: string) => void;
  resetDemoData: () => void;
}

const DataCtx = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState>(() => loadAll());

  // Persistir en localStorage (demo sin backend). Con una API esto se
  // sustituiría por llamadas a POST/PUT en cada acción de dominio.
  useEffect(() => {
    persistAll(state);
  }, [state]);

  const update = useCallback(<K extends CollectionKey,>(
    key: K,
    value: DataState[K] | ((prev: DataState[K]) => DataState[K])
  ) => {
    setState((prev) => {
      const next = typeof value === "function"
        ? (value as (p: DataState[K]) => DataState[K])(prev[key])
        : value;
      return { ...prev, [key]: next };
    });
  }, []);

  const notify = useCallback<DataContextValue["notify"]>((input) => {
    const notification: AppNotification = {
      ...input,
      id: newId("n"),
      date: new Date().toISOString(),
      read: false,
    };
    setState((prev) => ({ ...prev, notifications: [notification, ...prev.notifications] }));
  }, []);

  const saveProject = useCallback((project: Project) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.some((p) => p.id === project.id)
        ? prev.projects.map((p) => (p.id === project.id ? project : p))
        : [...prev.projects, project],
    }));
  }, []);

  const saveTask = useCallback((task: Task, actorId?: string) => {
    setState((prev) => {
      const existing = prev.tasks.find((t) => t.id === task.id);
      const projectName = prev.projects.find((p) => p.id === task.project)?.name ?? "";
      const actor = actorId ?? task.updatedBy ?? "";
      const push = (userId: string | undefined | null, title: string, body: string) => {
        if (!userId || userId === actorId) return null;
        return {
          id: newId("n"),
          userId,
          title,
          body,
          type: "TASK" as const,
          resourceType: "TASK" as const,
          resourceId: task.id,
          date: new Date().toISOString(),
          read: false,
        };
      };

      const notifications = [...prev.notifications];
      const history = [...(task.history ?? [])];
      const now = new Date().toISOString();

      // Nueva asignación (o cambio de responsable)
      const assigneeChanged = !existing || existing.assignee !== task.assignee;
      if (assigneeChanged && task.assignee) {
        const n = push(
          task.assignee,
          "Has sido asignado a una nueva tarea",
          `${task.title} — ${projectName}`
        );
        if (n) notifications.unshift(n);
        if (existing) {
          history.push({
            id: newId("h"), taskId: task.id, userId: actor, type: "assigned",
            to: task.assignee, date: now,
          });
        }
      }

      // Transiciones del flujo Classroom
      if (existing && existing.status !== task.status) {
        const project = prev.projects.find((p) => p.id === task.project);
        history.push({
          id: newId("h"), taskId: task.id, userId: actor, type: "status_changed",
          from: existing.status, to: task.status, date: now,
        });
        if (task.status === "returned") {
          // La última observación del revisor queda como evento de devolución
          const lastNote = [...task.comments].reverse().find((c) => c.userId === actor);
          history.push({
            id: newId("h"), taskId: task.id, userId: actor, type: "returned",
            text: lastNote?.text ?? "Devuelta para corrección", date: now,
          });
        }
        if (task.status === "submitted") {
          // Entregada → avisa al responsable del proyecto y al creador
          [project?.manager, task.createdBy].forEach((rid) => {
            const n = push(
              rid,
              "Tarea entregada para revisión",
              `${task.title} — ${projectName}`
            );
            if (n) notifications.unshift(n);
          });
        } else if (task.status === "approved") {
          const n = push(
            task.assignee,
            "Tu tarea fue aprobada",
            `${task.title} — ${projectName}`
          );
          if (n) notifications.unshift(n);
        } else if (task.status === "returned") {
          const n = push(
            task.assignee,
            "Tu tarea fue devuelta para corrección",
            `${task.title} — ${projectName}`
          );
          if (n) notifications.unshift(n);
        }
      }

      const nextTask = { ...task, history };
      const tasks = existing
        ? prev.tasks.map((t) => (t.id === task.id ? nextTask : t))
        : [...prev.tasks, nextTask];

      return { ...prev, tasks, notifications };
    });
  }, []);

  const addTaskAttachment = useCallback(
    (taskId: string, attachment: Omit<TaskAttachment, "id">, actorId: string) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                attachments: [...(t.attachments ?? []), { ...attachment, id: newId("att") }],
                updatedBy: actorId,
                updatedAt: new Date().toISOString(),
                history: [
                  ...(t.history ?? []),
                  {
                    id: newId("h"), taskId, userId: actorId, type: "attachment" as const,
                    text: "Adjuntó un archivo al trabajo",
                    fileName: attachment.name,
                    date: new Date().toISOString(),
                  },
                ],
              }
            : t
        ),
      }));
    },
    []
  );

  const removeTaskAttachment = useCallback(
    (taskId: string, attachmentId: string, actorId: string) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                attachments: (t.attachments ?? []).filter((a) => a.id !== attachmentId),
                updatedBy: actorId,
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
      }));
    },
    []
  );

  const saveMeeting = useCallback((meeting: Meeting) => {
    setState((prev) => {
      const exists = prev.meetings.some((m) => m.id === meeting.id);
      const meetings = exists
        ? prev.meetings.map((m) => (m.id === meeting.id ? meeting : m))
        : [...prev.meetings, meeting];
      const newOnes = meeting.participants
        .filter((pid) => !exists || !prev.meetings.find((m) => m.id === meeting.id)?.participants.includes(pid))
        .map<AppNotification>((pid) => ({
          id: newId("n"),
          userId: pid,
          title: "Has sido invitado a una reunión",
          body: `${meeting.topic} — ${prev.projects.find((p) => p.id === meeting.project)?.name ?? ""}`,
          type: "MEETING",
          resourceType: "MEETING",
          resourceId: meeting.id,
          date: new Date().toISOString(),
          read: false,
        }));
      return { ...prev, meetings, notifications: [...newOnes, ...prev.notifications] };
    });
  }, []);

  const saveMinute = useCallback((minute: Minute) => {
    setState((prev) => ({
      ...prev,
      minutes: prev.minutes.some((m) => m.id === minute.id)
        ? prev.minutes.map((m) => (m.id === minute.id ? minute : m))
        : [...prev.minutes, minute],
    }));
  }, []);

  const saveUser = useCallback((user: User) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.some((u) => u.id === user.id)
        ? prev.users.map((u) => (u.id === user.id ? user : u))
        : [...prev.users, user],
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback((userId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n)),
    }));
  }, []);

  const grantAccess = useCallback<DataContextValue["grantAccess"]>((input) => {
    setState((prev) => {
      const existing = prev.accessGrants.find(
        (g) => g.userId === input.userId && g.resourceType === input.resourceType && g.resourceId === input.resourceId
      );
      const grant: AccessGrant = {
        id: existing?.id ?? newId("g"),
        userId: input.userId,
        resourceType: input.resourceType,
        resourceId: input.resourceId,
        projectId: input.projectId,
        grantedBy: input.grantedBy,
        date: new Date().toISOString(),
        reason: input.reason,
        status: "active",
      };
      const accessGrants = existing
        ? prev.accessGrants.map((g) => (g.id === grant.id ? grant : g))
        : [...prev.accessGrants, grant];
      const notification: AppNotification = {
        id: newId("n"),
        userId: input.userId,
        title: "Has recibido un acceso nuevo",
        body: input.message,
        type: "ACCESS",
        resourceType: input.resourceType,
        resourceId: input.resourceId,
        date: new Date().toISOString(),
        read: false,
      };
      return { ...prev, accessGrants, notifications: [notification, ...prev.notifications] };
    });
  }, []);

  const revokeAccess = useCallback((grantId: string) => {
    setState((prev) => ({
      ...prev,
      accessGrants: prev.accessGrants.map((g) =>
        g.id === grantId ? { ...g, status: "revoked" as const } : g
      ),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(loadAll());
  }, []);

  const value = useMemo<DataContextValue>(
    () => ({
      state, update, saveProject, saveTask, addTaskAttachment,
      removeTaskAttachment, saveMeeting, saveMinute, saveUser,
      notify, markNotificationRead, markAllNotificationsRead, grantAccess, revokeAccess,
      resetDemoData,
    }),
    [state, update, saveProject, saveTask, addTaskAttachment,
      removeTaskAttachment, saveMeeting, saveMinute, saveUser, notify,
      markNotificationRead, markAllNotificationsRead, grantAccess, revokeAccess, resetDemoData]
  );

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}

export function useData() {
  const ctx = useContext(DataCtx);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
