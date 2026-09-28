// ============================================================
// SEMILLA DE DATOS DEL PROTOTIPO (DEMO / PENDIENTE DE VALIDACIÓN)
// Estos datos solo existen para demostrar las reglas de acceso.
// Se copian a localStorage en la primera carga (ver services/repository.ts).
// En producción serán reemplazados por la API + PostgreSQL.
// ============================================================
import type {
  User, Role, Project, Task, Meeting, FieldVisit, Report, ReportVersion,
  ReportReview, LogEntry, Minute, DocumentItem, Email, ActivityItem,
} from "@/features/system/data/types";
import { PERMISSIONS } from "@/features/system/security/permissions";

// ------------------------------------------------------------
// USUARIOS (3 roles: 1 por rol)
// u1 Administrador Demo | u2 Gerente Demo | u3 Especialista Demo
// ------------------------------------------------------------
export const users: User[] = [
  { id: "u1", name: "Administrador Demo", email: "administrador@srconsultores.com", password: "admin123", roleId: "role1", role: "Administrador", avatar: "AD", status: "active", color: "#0EA5E9" },
  { id: "u2", name: "Gerente Demo", email: "gerente@srconsultores.com", password: "gerente123", roleId: "role2", role: "Gerente General", avatar: "GD", status: "active", color: "#16A34A" },
  { id: "u3", name: "Especialista Demo", email: "especialista@srconsultores.com", password: "especial123", roleId: "role3", role: "Especialista", avatar: "ED", status: "active", color: "#8B5CF6" },
];

// ------------------------------------------------------------
// ROLES Y PERMISOS (matriz editable desde "Roles y permisos")
// ------------------------------------------------------------
function allPerms(): Record<string, boolean> {
  const perms: Record<string, boolean> = {};
  PERMISSIONS.forEach((p) => { perms[p.key] = true; });
  return perms;
}

function permsOf(enabled: string[]): Record<string, boolean> {
  const perms: Record<string, boolean> = {};
  PERMISSIONS.forEach((p) => { perms[p.key] = enabled.includes(p.key); });
  return perms;
}

function count(perms: Record<string, boolean>): number {
  return Object.values(perms).filter(Boolean).length;
}

const adminPerms = allPerms();

const gerentePerms = permsOf([
  "PROJECT_VIEW", "PROJECT_CREATE", "PROJECT_EDIT",
  "TASK_VIEW", "TASK_CREATE", "TASK_ASSIGN", "TASK_UPDATE", "TASK_UPDATE_OWN",
  "REPORT_VIEW", "REPORT_CREATE", "REPORT_REVIEW",
  "DOC_VIEW", "DOC_MANAGE", "LOG_VIEW", "LOG_CREATE", "MINUTE_VIEW", "MINUTE_CREATE",
  "MEETING_VIEW", "MEETING_CREATE", "VISIT_VIEW", "VISIT_CREATE", "CALENDAR_VIEW",
  "EMAIL_VIEW", "EMAIL_REGISTER",
  "ACCESS_GRANT", "ANALYTICS_VIEW",
]);

const especialistaPerms = permsOf([
  "PROJECT_VIEW",
  "TASK_VIEW", "TASK_UPDATE_OWN",
  "REPORT_VIEW",
  "DOC_VIEW", "LOG_VIEW", "MINUTE_VIEW",
  "MEETING_VIEW", "VISIT_VIEW",
]);

export const roles: Role[] = [
  { id: "role1", key: "ADMIN", name: "Administrador", description: "Administra usuarios, roles, permisos y configuración general del sistema", permissions: count(adminPerms), perms: adminPerms },
  { id: "role2", key: "GERENTE", name: "Gerente General", description: "Gestiona los proyectos que tiene asignados: tareas, reuniones, documentación y accesos", permissions: count(gerentePerms), perms: gerentePerms },
  { id: "role3", key: "ESPECIALISTA", name: "Especialista", description: "Trabaja sobre sus proyectos asignados: sus tareas, reuniones y documentación autorizada", permissions: count(especialistaPerms), perms: especialistaPerms },
];

// ------------------------------------------------------------
// PROYECTOS
// manager  = responsable del proyecto (Gerente General)
// members  = usuarios con acceso al proyecto (Proyecto <-> Usuarios)
//
// Demo: Especialista Demo (u3) SOLO pertenece a Supervisión Residencial,
// por lo que no verá los demás proyectos.
// ------------------------------------------------------------
export const projects: Project[] = [
  {
    id: "p1",
    name: "Supervisión de Proyecto Residencial",
    description: "Supervisión técnica y administrativa de conjunto habitacional de 120 unidades en zona norte.",
    status: "active",
    startDate: "2026-01-15",
    endDate: "2027-06-30",
    progress: 68,
    manager: "u2",
    members: ["u2", "u3"],
    tasks: 24,
    tasksCompleted: 16,
    color: "#0EA5E9",
  },
  {
    id: "p2",
    name: "Consultoría de Infraestructura Vial",
    description: "Evaluación y consultoría para mejoramiento de red vial municipal, tramo norte-sur 42 km.",
    status: "in_progress",
    startDate: "2026-03-01",
    endDate: "2026-10-31",
    progress: 45,
    manager: "u2",
    members: ["u2", "u3"],
    tasks: 18,
    tasksCompleted: 8,
    color: "#16A34A",
  },
  {
    id: "p3",
    name: "Supervisión de Obras Civiles",
    description: "Control de calidad y supervisión de obra de puente vehicular sobre río central, longitud 180 m.",
    status: "in_progress",
    startDate: "2025-09-01",
    endDate: "2026-10-15",
    progress: 82,
    manager: "u2",
    members: ["u2", "u3"],
    tasks: 31,
    tasksCompleted: 25,
    color: "#F59E0B",
  },
  {
    id: "p4",
    name: "Auditoría de Sistemas Estructurales",
    description: "Revisión y auditoría de condiciones estructurales de 8 edificios en el distrito comercial.",
    status: "active",
    startDate: "2026-02-01",
    endDate: "2026-09-25",
    progress: 30,
    manager: "u2",
    members: ["u2"],
    tasks: 15,
    tasksCompleted: 5,
    color: "#8B5CF6",
  },
  {
    id: "p5",
    name: "Plan Maestro de Drenaje Pluvial",
    description: "Elaboración de plan maestro para sistema de drenaje pluvial en cuenca hidrográfica urbana.",
    status: "completed",
    startDate: "2025-01-01",
    endDate: "2025-12-31",
    progress: 100,
    manager: "u2",
    members: ["u2"],
    tasks: 22,
    tasksCompleted: 22,
    color: "#64748B",
  },
];

// ------------------------------------------------------------
// TAREAS (el responsable siempre es miembro del proyecto)
// ------------------------------------------------------------
export const tasks: Task[] = [
  { id: "t1", title: "Revisión de planos estructurales", project: "p1", assignee: "u3", priority: "high", status: "in_progress", progress: 75, dueDate: "2026-10-15", startDate: "2026-09-01", description: "Análisis y revisión técnica de los planos estructurales proporcionados por el contratista.", comment: "Revisar con especial atención las notas de la sección 3B del plano de cimentación.", createdBy: "u2" },
  { id: "t2", title: "Informe mensual de avance", project: "p1", assignee: "u3", priority: "high", status: "review", progress: 90, dueDate: "2026-09-30", startDate: "2026-09-20", description: "Elaboración del informe mensual de avance de obra para presentar al cliente.", comment: "Incluir fotografías del avance en sector B y actualizar tabla de progreso.", createdBy: "u2" },
  { id: "t3", title: "Visita de inspección - Sector A", project: "p1", assignee: "u3", priority: "medium", status: "active_task", progress: 0, dueDate: "2026-10-22", startDate: "2026-09-22", description: "Inspección de calidad en el sector A del proyecto residencial.", comment: "", createdBy: "u2" },
  { id: "t4", title: "Análisis de suelos - Tramo 12", project: "p2", assignee: "u3", priority: "high", status: "finished", progress: 100, dueDate: "2026-09-05", startDate: "2026-08-20", description: "Análisis geotécnico del tramo 12 de la vía en evaluación.", comment: "Coordinar con laboratorio para entrega de resultados en 5 días hábiles.", createdBy: "u2" },
  { id: "t5", title: "Reunión con municipalidad", project: "p2", assignee: "u2", priority: "medium", status: "active_task", progress: 20, dueDate: "2026-10-18", startDate: "2026-09-10", description: "Reunión de coordinación con equipo técnico de la municipalidad.", comment: "Preparar presentación ejecutiva de avances del tramo norte.", createdBy: "u2" },
  { id: "t6", title: "Control de calidad cimentación", project: "p3", assignee: "u3", priority: "critical", status: "overdue", progress: 60, dueDate: "2026-09-08", startDate: "2026-08-25", description: "Supervisión y control de calidad en el proceso de cimentación del puente.", comment: "Verificar densidad del acero instalado según especificaciones del diseñador.", createdBy: "u2" },
  { id: "t7", title: "Revisión de acero de refuerzo", project: "p3", assignee: "u3", priority: "high", status: "finished", progress: 100, dueDate: "2026-09-01", startDate: "2026-08-20", description: "Verificación de especificaciones de acero de refuerzo instalado.", comment: "", createdBy: "u2" },
  { id: "t8", title: "Medición topográfica", project: "p3", assignee: "u3", priority: "medium", status: "review", progress: 85, dueDate: "2026-10-25", startDate: "2026-09-15", description: "Levantamiento topográfico de avance de obra.", comment: "Usar coordenadas del hito BM-07 como referencia de nivelación.", createdBy: "u2" },
  { id: "t9", title: "Evaluación estructural Ed. Central", project: "p4", assignee: "u2", priority: "high", status: "assigned", progress: 0, dueDate: "2026-10-30", startDate: "2026-09-20", description: "Evaluación técnica del edificio central del distrito comercial.", comment: "Solicitar planos as-built al propietario antes de iniciar la evaluación.", createdBy: "u2" },
  { id: "t10", title: "Recopilación de documentación", project: "p1", assignee: "u3", priority: "low", status: "finished", progress: 100, dueDate: "2026-09-05", startDate: "2026-09-01", description: "Recopilación y organización de documentación técnica del proyecto.", comment: "", createdBy: "u2" },
];

// ------------------------------------------------------------
// INFORMES
// ------------------------------------------------------------
export const reports: Report[] = [
  { id: "r1", title: "Informe de Avance Septiembre 2026", project: "p1", responsible: "u2", status: "review", version: "2.1", updatedAt: "2026-09-08", reviewStatus: "pending" },
  { id: "r2", title: "Informe Técnico de Suelos", project: "p2", responsible: "u2", status: "approved", version: "1.0", updatedAt: "2026-09-05", reviewStatus: "approved" },
  { id: "r3", title: "Informe de Supervisión Q3", project: "p3", responsible: "u2", status: "draft", version: "1.2", updatedAt: "2026-09-09", reviewStatus: "pending" },
  { id: "r4", title: "Informe Final de Auditoría", project: "p4", responsible: "u2", status: "review", version: "1.0", updatedAt: "2026-09-07", reviewStatus: "in_review" },
];

export const reportVersions: ReportVersion[] = [
  { id: "rv1", reportId: "r1", version: "1.0", date: "2026-08-01", author: "u2", status: "superseded", notes: "Versión inicial" },
  { id: "rv2", reportId: "r1", version: "1.1", date: "2026-08-15", author: "u2", status: "superseded", notes: "Correcciones menores de formato" },
  { id: "rv3", reportId: "r1", version: "2.0", date: "2026-09-01", author: "u2", status: "superseded", notes: "Revisión completa con nuevos datos de avance" },
  { id: "rv4", reportId: "r1", version: "2.1", date: "2026-09-08", author: "u2", status: "current", notes: "Incorporación de observaciones del revisor" },
];

export const reportReviews: ReportReview[] = [
  { id: "rr1", reportId: "r1", date: "2026-08-20", reviewer: "u2", observations: "Se requiere incorporar fotografías del avance en sector B y actualizar tabla de progreso.", status: "addressed" },
  { id: "rr2", reportId: "r1", date: "2026-09-05", reviewer: "u2", observations: "Falta incluir el cronograma actualizado de actividades pendientes para octubre.", status: "pending" },
];

// ------------------------------------------------------------
// REUNIONES Y VISITAS (registradas como type "visit" en el calendario)
//
// CASO DEMOSTRACIÓN:
//   m1 → participan Gerente + Especialista  (SÍ la ve)
//   m2 → participan Gerente + Especialista  (NO la ve: es el caso de acceso concedido)
//   m6 → solo el Gerente                   (no la ve nadie más)
// ------------------------------------------------------------
export const meetings: Meeting[] = [
  { id: "m1", project: "p1", date: "2026-09-15", time: "09:00", topic: "Revisión de avance mensual", location: "Sala de reuniones A", participants: ["u2", "u3"], type: "meeting", files: [] },
  { id: "m2", project: "p1", date: "2026-09-18", time: "14:00", topic: "Revisión técnica de avances", location: "Sala de reuniones B", participants: ["u2"], type: "meeting", files: ["Agenda_Reunión.pdf"] },
  { id: "m3", project: "p3", date: "2026-09-22", time: "10:00", topic: "Revisión de planos de puente", location: "Oficina Central", participants: ["u2", "u3"], type: "meeting", files: [] },
  { id: "m4", project: "p1", date: "2026-09-25", time: "08:00", topic: "Inspección sector norte", location: "Obra - Sector Norte", participants: ["u2", "u3"], type: "visit", files: [] },
  { id: "m5", project: "p3", date: "2026-09-28", time: "07:30", topic: "Control de vaciado de concreto", location: "Puente Río Central", participants: ["u2", "u3"], type: "visit", files: [] },
  { id: "m6", project: "p1", date: "2026-09-30", time: "16:00", topic: "Coordinación interna de avances", location: "Oficina Central", participants: ["u2"], type: "meeting", files: [] },
];

export const fieldVisits: FieldVisit[] = [
  { id: "fv1", project: "p1", date: "2026-09-03", location: "Obra Residencial Sector A - Zona Norte", objective: "Verificar avance de obra gris y calidad de materiales", responsible: "u2", participants: ["u2", "u3"], observations: "Se observan avances conformes con el cronograma. Pendiente revisión de instalaciones eléctricas en piso 3.", photos: 8 },
  { id: "fv2", project: "p2", date: "2026-09-05", location: "Tramo Vial km 15-22", objective: "Evaluación del estado de la carpeta asfáltica existente", responsible: "u2", participants: ["u2", "u3"], observations: "Se identificaron 3 zonas de deterioro severo que requieren intervención inmediata.", photos: 12 },
  { id: "fv3", project: "p3", date: "2026-09-08", location: "Sitio de construcción Puente Río Central", objective: "Supervisión del proceso de cimentación", responsible: "u2", participants: ["u2", "u3"], observations: "Proceso de cimentación avanza según especificaciones. Se verificó densidad de acero de refuerzo.", photos: 15 },
];

// ------------------------------------------------------------
// DOCUMENTOS
// ------------------------------------------------------------
export const documents: DocumentItem[] = [
  { id: "d1", name: "Planos Arquitectónicos Rev.3", type: "PDF", project: "p1", date: "2026-09-01", user: "u2", status: "approved", size: "12.4 MB" },
  { id: "d2", name: "Estudio de Suelos - Informe Final", type: "PDF", project: "p2", date: "2026-09-05", user: "u2", status: "approved", size: "8.2 MB" },
  { id: "d3", name: "Especificaciones Técnicas Puente", type: "DOCX", project: "p3", date: "2026-09-06", user: "u3", status: "review", size: "3.1 MB" },
  { id: "d4", name: "Cronograma de Obra Actualizado", type: "XLSX", project: "p1", date: "2026-09-08", user: "u2", status: "current", size: "1.8 MB" },
  { id: "d5", name: "Contrato de Consultoría", type: "PDF", project: "p2", date: "2026-03-01", user: "u2", status: "approved", size: "2.5 MB" },
  { id: "d6", name: "Planos DWG - Puente", type: "DWG", project: "p3", date: "2026-09-07", user: "u3", status: "current", size: "45.2 MB" },
  { id: "d7", name: "Memoria de Cálculo Estructural", type: "PDF", project: "p4", date: "2026-09-02", user: "u2", status: "review", size: "6.8 MB" },
];

// ------------------------------------------------------------
// BITÁCORAS
// ------------------------------------------------------------
export const logEntries: LogEntry[] = [
  {
    id: "l1", project: "p1", date: "2026-09-08", user: "u2",
    content: "Se realizó revisión de avance en sector A. El contratista presenta retraso de 3 días.",
    status: "signed",
    location: "Obra Residencial Zona Norte - Sector A",
    reportNumber: "BIT-2026-047",
    startTime: "08:30", endTime: "12:00", duration: "3h 30min",
    objective: "Verificar avance de obra gris y cumplimiento de especificaciones técnicas",
    activities: "Recorrido por pisos 2 y 3. Revisión de instalaciones sanitarias. Control de calidad de mezcla de concreto en columnas.",
    observations: "El contratista presenta retraso de 3 días en instalaciones sanitarias. Se emitió llamado de atención formal por incumplimiento de cronograma.",
    participants: ["u2", "u3"],
    executedBy: "Gerente Demo",
    reviewedBy: "Administrador Demo",
    consultantName: "Gerente Demo",
    specialty: "Supervisión de Obra",
    elaboratedBy: "Gerente Demo",
    generatedDoc: "Bitacora_BIT-2026-047_generada.pdf",
    signedDoc: "Bitacora_BIT-2026-047_firmada.pdf",
  },
  {
    id: "l2", project: "p1", date: "2026-09-05", user: "u3",
    content: "Recepción de planos revisados por el calculista estructural.",
    status: "generated",
    location: "Oficina Central SR Consultores",
    reportNumber: "BIT-2026-046",
    startTime: "09:00", endTime: "11:00", duration: "2h",
    objective: "Revisión y aceptación de planos corregidos por calculista estructural",
    activities: "Análisis detallado de planos revisados. Verificación de incorporación de observaciones previas. Aprobación de cambios.",
    observations: "Los planos revisados incorporan correctamente las observaciones del informe anterior. Se aprueban para construcción.",
    participants: ["u3", "u2"],
    executedBy: "Especialista Demo",
    reviewedBy: "Gerente Demo",
    consultantName: "Especialista Demo",
    specialty: "Consultoría Estructural",
    elaboratedBy: "Especialista Demo",
    generatedDoc: "Bitacora_BIT-2026-046_generada.pdf",
    signedDoc: "",
  },
  {
    id: "l3", project: "p3", date: "2026-09-08", user: "u3",
    content: "Control de vaciado de concreto en pilar P-3.",
    status: "generated",
    location: "Puente Río Central - Margen Derecha",
    reportNumber: "BIT-2026-049",
    startTime: "07:00", endTime: "15:00", duration: "8h",
    objective: "Supervisión y control de calidad del vaciado de concreto en pilar P-3",
    activities: "Verificación de armadura previa al vaciado. Control de slump de concreto. Toma de cilindros para ensayo a 7 y 28 días. Supervisión del proceso de vaciado.",
    observations: "Slump de concreto conforme a especificaciones (12 ± 2 cm). Se tomaron 6 cilindros. Proceso de vaciado sin incidencias.",
    participants: ["u3", "u2"],
    executedBy: "Especialista Demo",
    reviewedBy: "Gerente Demo",
    consultantName: "Especialista Demo",
    specialty: "Supervisión de Obras Civiles",
    elaboratedBy: "Especialista Demo",
    generatedDoc: "Bitacora_BIT-2026-049_generada.pdf",
    signedDoc: "",
  },
];

// ------------------------------------------------------------
// ACTAS
// min1 está ligada a la reunión m2 (a la que Especialista Demo NO asiste).
// Ese es el recurso que el gerente puede conceder/revocar en la demostración.
// ------------------------------------------------------------
export const minutes: Minute[] = [
  { id: "min1", project: "p1", date: "2026-09-18", responsible: "u2", meetingId: "m2", description: "Acta de la reunión de revisión técnica de avances. Se revisó el cronograma ejecutivo y los compromisos con el cliente." },
  { id: "min2", project: "p2", date: "2026-09-05", responsible: "u2", description: "Acta de coordinación con equipo de municipalidad. Se acordaron procedimientos de entrega de información técnica." },
  { id: "min3", project: "p3", date: "2026-09-08", responsible: "u3", description: "Acta de supervisión de vaciado de concreto. Se verificó cumplimiento de especificaciones técnicas del contrato." },
];

// ------------------------------------------------------------
// CORREOS (herramienta externa; el módulo se puede ocultar por permiso)
// ------------------------------------------------------------
export const emails: Email[] = [
  { id: "e1", sender: "Constructora ABC", recipient: "Gerente Demo", subject: "Solicitud de aprobación de materiales - Acero de refuerzo", project: "p3", date: "2026-09-07", description: "Solicitud formal para aprobación de acero de refuerzo marca ACEREX, según especificaciones del contrato." },
  { id: "e2", sender: "Municipalidad Central", recipient: "Gerente Demo", subject: "Entrega de cartografía digital actualizada", project: "p2", date: "2026-09-06", description: "Remisión de archivos de cartografía digital en formato shapefile para el proyecto vial." },
  { id: "e3", sender: "Laboratorio Estructural SA", recipient: "Especialista Demo", subject: "Resultados de ensayos de cilindros de concreto", project: "p3", date: "2026-09-09", description: "Informe de resultados de ensayos de compresión de cilindros de concreto a 7 y 28 días." },
];

export const activityFeed: ActivityItem[] = [
  { id: "a1", type: "task_completed", user: "u3", text: "completó la tarea", target: "Revisión de acero de refuerzo", project: "p3", time: "Hace 2 horas" },
  { id: "a2", type: "report_updated", user: "u2", text: "actualizó el informe", target: "Informe de Avance Septiembre 2026", project: "p1", time: "Hace 4 horas" },
  { id: "a3", type: "visit_created", user: "u2", text: "registró visita de campo en", target: "Puente Río Central", project: "p3", time: "Hace 6 horas" },
  { id: "a4", type: "task_created", user: "u2", text: "asignó la tarea", target: "Reunión con municipalidad", project: "p2", time: "Ayer" },
  { id: "a5", type: "document_uploaded", user: "u2", text: "subió el documento", target: "Estudio de Suelos - Informe Final", project: "p2", time: "Ayer" },
  { id: "a6", type: "meeting_scheduled", user: "u2", text: "programó reunión:", target: "Revisión de avance mensual", project: "p1", time: "Hace 2 días" },
];
