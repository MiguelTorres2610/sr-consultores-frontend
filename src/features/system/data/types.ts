import type { PermissionKey } from "@/features/system/security/permissions";

export type { PermissionKey };

export type RoleKey = "ADMIN" | "GERENTE" | "ESPECIALISTA";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  roleId: string;
  /** Nombre del rol en el momento de creación (solo para mostrarlo en listas). */
  role: string;
  avatar: string;
  status: "active" | "inactive";
  color: string;
}

export interface Role {
  id: string;
  key: RoleKey;
  name: string;
  description: string;
  permissions: number;
  perms: Record<string, boolean>;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: "active" | "in_progress" | "completed";
  startDate: string;
  endDate: string;
  progress: number;
  manager: string;
  members: string[];
  tasks: number;
  tasksCompleted: number;
  color: string;
}

export type TaskStatus =
  | "assigned"
  | "active_task"
  | "in_progress"
  | "review"
  | "finished"
  | "overdue";

export interface Task {
  id: string;
  title: string;
  project: string;
  assignee: string;
  priority: "critical" | "high" | "medium" | "low";
  status: TaskStatus;
  progress: number;
  dueDate: string;
  startDate: string;
  description: string;
  comment: string;
  createdBy?: string;
}

export interface Meeting {
  id: string;
  project: string;
  date: string;
  time: string;
  topic: string;
  location: string;
  participants: string[];
  type: "meeting" | "visit";
  files: string[];
}

export interface FieldVisit {
  id: string;
  project: string;
  date: string;
  location: string;
  objective: string;
  responsible: string;
  participants: string[];
  observations: string;
  photos: number;
}

export interface Report {
  id: string;
  title: string;
  project: string;
  responsible: string;
  status: string;
  version: string;
  updatedAt: string;
  reviewStatus: string;
}

export interface ReportVersion {
  id: string;
  reportId: string;
  version: string;
  date: string;
  author: string;
  status: string;
  notes: string;
}

export interface ReportReview {
  id: string;
  reportId: string;
  date: string;
  reviewer: string;
  observations: string;
  status: string;
}

export interface LogEntry {
  id: string;
  project: string;
  date: string;
  user: string;
  content: string;
  status: string;
  location?: string;
  reportNumber?: string;
  startTime?: string;
  endTime?: string;
  duration?: string;
  objective?: string;
  activities?: string;
  observations?: string;
  participants?: string[];
  executedBy?: string;
  reviewedBy?: string;
  consultantName?: string;
  specialty?: string;
  elaboratedBy?: string;
  generatedDoc?: string;
  signedDoc?: string;
  visitId?: string;
}

export interface Minute {
  id: string;
  project: string;
  date: string;
  responsible: string;
  description: string;
  meetingId?: string;
}

export interface DocumentItem {
  id: string;
  name: string;
  type: string;
  project: string;
  date: string;
  user: string;
  status: string;
  size: string;
  category?: string;
}

export interface Email {
  id: string;
  sender: string;
  recipient: string;
  subject: string;
  project: string;
  date: string;
  description: string;
}

export interface ActivityItem {
  id: string;
  type: string;
  user: string;
  text: string;
  target: string;
  project: string;
  time: string;
}

export type ResourceType = "MEETING" | "ACTA" | "VISIT" | "REPORT" | "LOG" | "DOCUMENT";

export interface AccessGrant {
  id: string;
  userId: string;
  resourceType: ResourceType;
  resourceId: string;
  projectId?: string;
  grantedBy: string;
  date: string;
  reason?: string;
  status: "active" | "revoked";
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: "TASK" | "MEETING" | "ACCESS" | "SYSTEM";
  /** Recurso al que abre la notificación (tarea o recurso con acceso controlado). */
  resourceType?: "TASK" | ResourceType;
  resourceId?: string;
  date: string;
  read: boolean;
}

export interface DataState {
  users: User[];
  roles: Role[];
  projects: Project[];
  tasks: Task[];
  meetings: Meeting[];
  fieldVisits: FieldVisit[];
  reports: Report[];
  reportVersions: ReportVersion[];
  reportReviews: ReportReview[];
  logEntries: LogEntry[];
  minutes: Minute[];
  documents: DocumentItem[];
  emails: Email[];
  activity: ActivityItem[];
  notifications: AppNotification[];
  accessGrants: AccessGrant[];
}

export type CollectionKey = keyof DataState;
