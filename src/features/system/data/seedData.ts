// Devuelve una copia profunda de la semilla inicial.
// Se usa cuando localStorage está vacío o cuando cambia la versión de semilla.
import * as seed from "@/features/system/data/mockData";
import type { DataState, CollectionKey } from "@/features/system/data/types";

export function seedData(): DataState {
  return {
    users: clone(seed.users),
    roles: clone(seed.roles),
    projects: clone(seed.projects),
    tasks: clone(seed.tasks),
    meetings: clone(seed.meetings),
    fieldVisits: clone(seed.fieldVisits),
    reports: clone(seed.reports),
    reportVersions: clone(seed.reportVersions),
    reportReviews: clone(seed.reportReviews),
    logEntries: clone(seed.logEntries),
    minutes: clone(seed.minutes),
    documents: clone(seed.documents),
    emails: clone(seed.emails),
    activity: clone(seed.activityFeed),
    notifications: [],
    accessGrants: [],
  };
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
