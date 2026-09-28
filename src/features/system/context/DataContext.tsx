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
  AppNotification, AccessGrant, CollectionKey, DataState, Meeting, Minute, Project, Task, User,
} from "@/features/system/data/types";
import { loadAll, persistAll, newId } from "@/features/system/services/repository";
import { removeItem, STORAGE_KEYS } from "@/features/system/services/localStorageService";

interface DataContextValue {
  state: DataState;
  update: <K extends CollectionKey>(
    key: K,
    value: DataState[K] | ((prev: DataState[K]) => DataState[K])
  ) => void;
  // Acciones de dominio (simulan llamadas a la API futura)
  saveProject: (project: Project) => void;
  saveTask: (task: Task) => void;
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
    reason?: string;
    message: string;
  }) => void;
  revokeAccess: (grantId: string) => void;
  resetDemoData: () => void;
}

const DataCtx = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState>(() => loadAll());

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

  const saveTask = useCallback((task: Task) => {
    setState((prev) => {
      const existing = prev.tasks.find((t) => t.id === task.id);
      const tasks = existing
        ? prev.tasks.map((t) => (t.id === task.id ? task : t))
        : [...prev.tasks, task];
      const assigneeChanged = !existing || existing.assignee !== task.assignee;
      const notifications = assigneeChanged && task.assignee
        ? [{
            id: newId("n"),
            userId: task.assignee,
            title: "Has sido asignado a una nueva tarea",
            body: `${task.title} — ${prev.projects.find((p) => p.id === task.project)?.name ?? ""}`,
            type: "TASK" as const,
            resourceType: "TASK" as const,
            resourceId: task.id,
            date: new Date().toISOString(),
            read: false,
          }, ...prev.notifications]
        : prev.notifications;
      return { ...prev, tasks, notifications };
    });
  }, []);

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
    [
      ...Object.values(STORAGE_KEYS),
    ].forEach((key) => removeItem(key));
    setState(loadAll());
  }, []);

  const value = useMemo<DataContextValue>(
    () => ({
      state, update, saveProject, saveTask, saveMeeting, saveMinute, saveUser,
      notify, markNotificationRead, markAllNotificationsRead, grantAccess, revokeAccess,
      resetDemoData,
    }),
    [state, update, saveProject, saveTask, saveMeeting, saveMinute, saveUser, notify,
      markNotificationRead, markAllNotificationsRead, grantAccess, revokeAccess, resetDemoData]
  );

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}

export function useData() {
  const ctx = useContext(DataCtx);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
