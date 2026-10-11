// Capa mínima de persistencia local (SOLO prototipo, sin backend).
// Toda la lectura/escritura de localStorage pasa por aquí para que en el
// futuro se sustituya por llamadas a una API REST sin tocar los componentes.
// SEED_VERSION: si cambia, los datos viejos se descartan y se siembra de nuevo
// (evita que una demo anterior "se quede pegada" tras un cambio del sistema).

const PREFIX = "sr_";

export function getItem<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setItem<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Almacenamiento lleno o no disponible: el prototipo sigue en memoria.
  }
}

export function removeItem(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    // ignorar
  }
}

export const STORAGE_KEYS = {
  users: "users",
  roles: "roles",
  projects: "projects",
  tasks: "tasks",
  meetings: "meetings",
  fieldVisits: "field_visits",
  reports: "reports",
  reportVersions: "report_versions",
  reportReviews: "report_reviews",
  logEntries: "log_entries",
  minutes: "minutes",
  documents: "documents",
  emails: "emails",
  activity: "activity",
  notifications: "notifications",
  accessGrants: "access_grants",
  seedVersion: "seed_version",
} as const;

export const SEED_VERSION = "task-versions-1.1";
