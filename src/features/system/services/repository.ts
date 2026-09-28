// Repositorio genérico por colección.
// Hoy persiste en localStorage; mañana cada método puede delegar a fetch()/API.
import { getItem, setItem, STORAGE_KEYS, SEED_VERSION, removeItem } from "./localStorageService";
import type { CollectionKey, DataState } from "@/features/system/data/types";
import { seedData } from "@/features/system/data/seedData";

const KEY_MAP: Record<CollectionKey, string> = {
  users: STORAGE_KEYS.users,
  roles: STORAGE_KEYS.roles,
  projects: STORAGE_KEYS.projects,
  tasks: STORAGE_KEYS.tasks,
  meetings: STORAGE_KEYS.meetings,
  fieldVisits: STORAGE_KEYS.fieldVisits,
  reports: STORAGE_KEYS.reports,
  reportVersions: STORAGE_KEYS.reportVersions,
  reportReviews: STORAGE_KEYS.reportReviews,
  logEntries: STORAGE_KEYS.logEntries,
  minutes: STORAGE_KEYS.minutes,
  documents: STORAGE_KEYS.documents,
  emails: STORAGE_KEYS.emails,
  activity: STORAGE_KEYS.activity,
  notifications: STORAGE_KEYS.notifications,
  accessGrants: STORAGE_KEYS.accessGrants,
};

/** Garantiza que existan datos sembrados (solo la primera vez o al cambiar de versión). */
export function ensureSeed(): void {
  const version = getItem<string | null>(STORAGE_KEYS.seedVersion, null);
  if (version !== SEED_VERSION) {
    const seed = seedData();
    (Object.keys(KEY_MAP) as CollectionKey[]).forEach((collection) => {
      setItem(KEY_MAP[collection], seed[collection]);
    });
    removeItem(STORAGE_KEYS.currentUser);
    setItem(STORAGE_KEYS.seedVersion, SEED_VERSION);
  }
}

export function readCollection<K extends CollectionKey>(key: K): DataState[K] {
  ensureSeed();
  return getItem<DataState[K]>(KEY_MAP[key], seedData()[key]);
}

export function writeCollection<K extends CollectionKey>(key: K, value: DataState[K]): void {
  setItem(KEY_MAP[key], value);
}

/** Carga el estado completo (usado por DataProvider). */
export function loadAll(): DataState {
  ensureSeed();
  const keys = Object.keys(KEY_MAP) as CollectionKey[];
  const state = {} as DataState;
  keys.forEach((k) => {
    (state as unknown as Record<string, unknown>)[k] = readCollection(k);
  });
  return state;
}

export function persistAll(state: DataState): void {
  const keys = Object.keys(KEY_MAP) as CollectionKey[];
  keys.forEach((k) => writeCollection(k, state[k]));
}

export function newId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000).toString(36)}`;
}
