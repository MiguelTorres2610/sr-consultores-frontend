// ============================================================
// SEMILLA DE DATOS DEL PROTOTIPO (DEMO / PENDIENTE DE VALIDACIÓN)
// Estos datos solo existen para demostrar las reglas de acceso.
// Se copian a localStorage en la primera carga (ver services/repository.ts).
// En producción serán reemplazados por la API + PostgreSQL.
// ============================================================
import type {
  User, Role, Project, Task, Meeting, FieldVisit, Report, ReportVersion,
  ReportReview, LogEntry, Minute, DocumentItem, Email, ActivityItem, TaskEvent,
  TaskSubmission,
} from "@/features/system/data/types";
import { PERMISSIONS } from "@/features/system/security/permissions";

// ------------------------------------------------------------
// USUARIOS (4 roles, UN usuario por rol — el sistema definitivo)
//   u1  Gerencia Demo             → GERENCIA (responsable de proyectos)
//   u9  Carla Domínguez           → GERENCIA_ADM
//   u3  Especialista Demo         → ESPECIALISTA (equipo de campo)
//   u10 Lucía Vega                → ARCHIVO
// ------------------------------------------------------------
// Usuarios de demostración. La contraseña es la misma para los cuatro y
// coincide con la del seed del backend (server/prisma/seed.ts), de modo que
// el texto que muestra esta pantalla es el que realmente valida la API.
// El hash bcrypt vive únicamente en la base de datos; aquí está en claro
// solo porque son datos de prueba.
// ------------------------------------------------------------
export const users: User[] = [
  { id: "u1", name: "Gerencia Demo", email: "gerencia@srconsultores.com", password: "12345", roleId: "role1", role: "Gerencia", avatar: "GD", status: "active", color: "#0EA5E9" },
  { id: "u9", name: "Carla Domínguez", email: "gerencia.adm@srconsultores.com", password: "12345", roleId: "role2", role: "Gerencia administrative", avatar: "CD", status: "active", color: "#14B8A6" },
  { id: "u3", name: "Especialista Demo", email: "especialista@srconsultores.com", password: "12345", roleId: "role3", role: "Especialista", avatar: "ED", status: "active", color: "#8B5CF6" },
  { id: "u10", name: "Lucía Vega", email: "archivo@srconsultores.com", password: "12345", roleId: "role4", role: "Archivo", avatar: "LV", status: "active", color: "#A855F7" },
];

// ------------------------------------------------------------
// ROLES Y PERMISOS (matriz editable desde "Roles y permisos")
// ------------------------------------------------------------
function permsOf(enabled: string[]): Record<string, boolean> {
  const perms: Record<string, boolean> = {};
  PERMISSIONS.forEach((p) => { perms[p.key] = enabled.includes(p.key); });
  return perms;
}

function count(perms: Record<string, boolean>): number {
  return Object.values(perms).filter(Boolean).length;
}

const gerenciaPerms = permsOf([
  "PROJECT_VIEW", "PROJECT_VIEW_ALL", "PROJECT_CREATE", "PROJECT_EDIT", "PROJECT_DELETE",
  "TASK_VIEW", "TASK_CREATE", "TASK_ASSIGN", "TASK_UPDATE", "TASK_UPDATE_OWN",
  "REPORT_VIEW", "REPORT_CREATE", "REPORT_REVIEW", "REPORT_APPROVE",
  "DOC_VIEW", "DOC_MANAGE", "LOG_VIEW", "LOG_CREATE", "MINUTE_VIEW", "MINUTE_CREATE",
  "MEETING_VIEW", "MEETING_CREATE", "VISIT_VIEW", "VISIT_CREATE", "CALENDAR_VIEW",
  "EMAIL_VIEW", "EMAIL_REGISTER",
  "ACCESS_GRANT", "ANALYTICS_VIEW",
  "USER_MANAGE", "ROLE_MANAGE", "SETTINGS",
]);

// Gerencia administrativa: mismos permisos que Gerencia (incluye crear
// bitácoras, actas y ayudas de memoria).
const gerenciaAdmPerms = { ...gerenciaPerms };

const especialistaPerms = permsOf([
  "PROJECT_VIEW",
  "TASK_VIEW", "TASK_UPDATE_OWN",
  "REPORT_VIEW",
  "DOC_VIEW", "LOG_VIEW", "MINUTE_VIEW",
  "MEETING_VIEW", "VISIT_VIEW", "CALENDAR_VIEW",
]);

const archivoPerms = permsOf([
  "PROJECT_VIEW", "PROJECT_VIEW_ALL", "TASK_VIEW",
  "REPORT_VIEW",
  "DOC_VIEW", "DOC_MANAGE", "LOG_VIEW", "LOG_CREATE", "MINUTE_VIEW", "MINUTE_CREATE",
  "MEETING_VIEW", "VISIT_VIEW", "CALENDAR_VIEW",
]);

export const roles: Role[] = [
  { id: "role1", key: "GERENCIA", name: "Gerencia", description: "Administra proyectos y tareas, asigna responsables, revisa resultados y solicita correcciones", permissions: count(gerenciaPerms), perms: gerenciaPerms },
  { id: "role2", key: "GERENCIA_ADM", name: "Gerencia administrativa", description: "Permisos de Gerencia más elaboración de bitácoras, actas y ayudas de memoria", permissions: count(gerenciaAdmPerms), perms: gerenciaAdmPerms },
  { id: "role3", key: "ESPECIALISTA", name: "Especialista", description: "Visualiza los proyectos en los que participa y solo sus tareas asignadas; actualiza progreso y responde observaciones", permissions: count(especialistaPerms), perms: especialistaPerms },
  { id: "role4", key: "ARCHIVO", name: "Archivo", description: "Elabora y registra bitácoras, actas y ayudas de memoria con la información de los ingenieros; no gestiona proyectos ni tareas", permissions: count(archivoPerms), perms: archivoPerms },
];

// ------------------------------------------------------------
// PROYECTOS
// manager  = responsable del proyecto (Gerencia)
// members  = usuarios con acceso al proyecto (Proyecto <-> Usuarios)
//
// Demo: Gerencia (u1) es responsable de los 5 proyectos. El Especialista
// (u3) participa en p1, p2 y p3; en p4 y p5 solo está Gerencia.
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
    manager: "u1",
    members: ["u1", "u3"],
    tasks: 26,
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
    manager: "u1",
    members: ["u1", "u3"],
    tasks: 20,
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
    manager: "u1",
    members: ["u1", "u3"],
    tasks: 33,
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
    manager: "u1",
    members: ["u1"],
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
    manager: "u1",
    members: ["u1"],
    tasks: 22,
    tasksCompleted: 22,
    color: "#64748B",
  },
];

// ------------------------------------------------------------
// TAREAS — FLUJO TIPO CLASSROOM (ver security/accessControl.ts)
//   assigned → submitted → approved | returned
//
//   Cada tarea tiene además:
//   - attachments: archivos de la entrega actual (borrador de trabajo)
//   - submissions: entregas versionadas (Entrega v1, v2…) con snapshot
//     de archivos en el momento de entregar
//   - history: historial real de cambios
//
//   Al aprobar una entrega se registra automáticamente un INFORME
//   formal (ver más abajo) con su propia copia de los archivos.
// ------------------------------------------------------------
type TaskSeed = Omit<Task, "attachments" | "history" | "submissions">;

const tasksSeed: TaskSeed[] = [
  {
    id: "t1", title: "Revisión de planos estructurales", project: "p1", assignee: "u3",
    priority: "high", status: "assigned",
    dueDate: "2026-10-15", startDate: "2026-09-01",
    description: "Análisis y revisión técnica de los planos estructurales proporcionados por el contratista.",
    comments: [
      { id: "c1", userId: "u1", text: "Revisar con especial atención las notas de la sección 3B del plano de cimentación.", date: "2026-09-02" },
      { id: "c2", userId: "u3", text: "Avancé con las tres primeras entregas; solo queda redactar el informe de observaciones.", date: "2026-10-03" },
    ],
    createdBy: "u1", updatedBy: "u3", updatedAt: "2026-10-03",
  },
  {
    id: "t2", title: "Informe mensual de avance", project: "p1", assignee: "u3",
    priority: "high", status: "submitted",
    dueDate: "2026-09-30", startDate: "2026-09-20",
    description: "Elaboración del informe mensual de avance de obra para presentar al cliente.",
    comments: [
      { id: "c3", userId: "u1", text: "Incluir fotografías del avance en sector B y actualizar tabla de progreso.", date: "2026-09-21" },
      { id: "c4", userId: "u3", text: "Listo, entregué el informe con las fotos y la tabla actualizadas. Queda pendiente tu aprobación.", date: "2026-09-29" },
    ],
    createdBy: "u1", updatedBy: "u3", updatedAt: "2026-09-29",
  },
  {
    id: "t3", title: "Visita de inspección - Sector A", project: "p1", assignee: "u3",
    priority: "medium", status: "assigned",
    dueDate: "2026-10-22", startDate: "2026-09-22",
    description: "Inspección de calidad en el sector A del proyecto residencial.",
    comments: [],
    createdBy: "u1",
  },
  {
    id: "t4", title: "Análisis de suelos - Tramo 12", project: "p2", assignee: "u3",
    priority: "high", status: "approved",
    dueDate: "2026-09-05", startDate: "2026-08-20",
    description: "Análisis geotécnico del tramo 12 de la vía en evaluación.",
    comments: [
      { id: "c5", userId: "u1", text: "Coordinar con laboratorio para entrega de resultados en 5 días hábiles.", date: "2026-08-21" },
      { id: "c6", userId: "u3", text: "Resultados recibidos e informe entregado dentro del plazo.", date: "2026-09-04" },
      { id: "c7", userId: "u1", text: "Informe revisado y aprobado. Excelente gestión.", date: "2026-09-05" },
    ],
    createdBy: "u1", updatedBy: "u1", updatedAt: "2026-09-05",
  },
  {
    id: "t5", title: "Reunión con municipalidad", project: "p2", assignee: "u1",
    priority: "medium", status: "assigned",
    dueDate: "2026-10-18", startDate: "2026-09-10",
    description: "Reunión de coordinación con equipo técnico de la municipalidad.",
    comments: [
      { id: "c8", userId: "u1", text: "Preparar presentación ejecutiva de avances del tramo norte.", date: "2026-09-10" },
    ],
    createdBy: "u1", updatedBy: "u1", updatedAt: "2026-09-15",
  },
  {
    id: "t6", title: "Control de calidad cimentación", project: "p3", assignee: "u3",
    priority: "critical", status: "assigned",
    dueDate: "2026-09-08", startDate: "2026-08-25",
    description: "Supervisión y control de calidad en el proceso de cimentación del puente.",
    comments: [
      { id: "c9", userId: "u1", text: "Verificar densidad del acero instalado según especificaciones del diseñador.", date: "2026-08-26" },
      { id: "c10", userId: "u3", text: "Densidad verificada conforme. Los cilindros de 7 días están listos para ensayo.", date: "2026-09-02" },
      { id: "c11", userId: "u1", text: "La fecha límite ya pasó (08/09). ¿Cómo estamos con los ensayos restantes?", date: "2026-09-09" },
    ],
    createdBy: "u1", updatedBy: "u1", updatedAt: "2026-09-09",
  },
  {
    id: "t7", title: "Revisión de acero de refuerzo", project: "p3", assignee: "u3",
    priority: "high", status: "approved",
    dueDate: "2026-09-01", startDate: "2026-08-20",
    description: "Verificación de especificaciones de acero de refuerzo instalado.",
    comments: [
      { id: "c12", userId: "u3", text: "Verificación finalizada sin observaciones. Se emite conformidad.", date: "2026-08-30" },
      { id: "c13", userId: "u1", text: "Conformidad aceptada. Tarea aprobada.", date: "2026-09-01" },
    ],
    createdBy: "u1", updatedBy: "u1", updatedAt: "2026-09-01",
  },
  {
    id: "t8", title: "Medición topográfica", project: "p3", assignee: "u3",
    priority: "medium", status: "submitted",
    dueDate: "2026-10-25", startDate: "2026-09-15",
    description: "Levantamiento topográfico de avance de obra.",
    comments: [
      { id: "c14", userId: "u1", text: "Usar coordenadas del hito BM-07 como referencia de nivelación.", date: "2026-09-16" },
      { id: "c15", userId: "u3", text: "Levantamiento terminado y planos generados. Entregado para revisión.", date: "2026-10-04" },
    ],
    createdBy: "u1", updatedBy: "u3", updatedAt: "2026-10-04",
  },
  {
    id: "t9", title: "Evaluación estructural Ed. Central", project: "p4", assignee: "u1",
    priority: "high", status: "assigned",
    dueDate: "2026-10-30", startDate: "2026-09-20",
    description: "Evaluación técnica del edificio central del distrito comercial.",
    comments: [
      { id: "c16", userId: "u1", text: "Solicitar planos as-built al propietario antes de iniciar la evaluación.", date: "2026-09-20" },
    ],
    createdBy: "u1",
  },
  {
    id: "t10", title: "Recopilación de documentación", project: "p1", assignee: "u3",
    priority: "low", status: "approved",
    dueDate: "2026-09-05", startDate: "2026-09-01",
    description: "Recopilación y organización de documentación técnica del proyecto.",
    comments: [],
    createdBy: "u1", updatedBy: "u1", updatedAt: "2026-09-05",
  },
  {
    id: "t11", title: "Levantamiento agronómico del lote 4", project: "p1", assignee: "u3",
    priority: "medium", status: "assigned",
    dueDate: "2026-10-20", startDate: "2026-09-28",
    description: "Levantamiento agronómico y de cobertura vegetal del lote 4 antes de la ampliación.",
    comments: [
      { id: "c17", userId: "u1", text: "Priorizar el lote 4, el cliente lo verá en la visita de la próxima semana.", date: "2026-09-29" },
    ],
    createdBy: "u1", updatedBy: "u3", updatedAt: "2026-10-02",
  },
  {
    id: "t12", title: "Revisión de planos arquitectónicos de fachada", project: "p1", assignee: "u3",
    priority: "medium", status: "assigned",
    dueDate: "2026-10-28", startDate: "2026-10-01",
    description: "Revisión de los planos de fachada y acabados entregados por el despacho de arquitectura.",
    comments: [],
    createdBy: "u1",
  },
  {
    id: "t13", title: "Estudio de impacto ambiental tramo 8", project: "p2", assignee: "u3",
    priority: "high", status: "assigned",
    dueDate: "2026-10-12", startDate: "2026-09-15",
    description: "Evaluación de impacto ambiental del tramo 8, incluyendo afectación de vegetación nativa y cuerpos de agua.",
    comments: [
      { id: "c18", userId: "u1", text: "El tramo 8 pasa cerca del humedal: detallar bien las medidas de mitigación.", date: "2026-09-16" },
      { id: "c19", userId: "u3", text: "Registro fotográfico completado (142 fotos). Ya tengo identificados 2 cuerpos de agua.", date: "2026-10-01" },
    ],
    createdBy: "u1", updatedBy: "u3", updatedAt: "2026-10-01",
  },
  {
    id: "t14", title: "Informe de topografía del tramo 12", project: "p2", assignee: "u3",
    priority: "high", status: "returned",
    dueDate: "2026-10-10", startDate: "2026-09-18",
    description: "Informe de levantamiento topográfico del tramo 12 con curvas de nivel y volúmenes de corte/relleno.",
    comments: [
      { id: "c20", userId: "u3", text: "Informe entregado con curvas de nivel y planos longitudinales.", date: "2026-10-01" },
      { id: "c21", userId: "u1", text: "Devuelto: falta la memoria de cálculo de volúmenes de corte/relleno y la firma del responsable. Corregir y volver a entregar.", date: "2026-10-02" },
    ],
    createdBy: "u1", updatedBy: "u1", updatedAt: "2026-10-02",
  },
  {
    id: "t15", title: "Memoria de cálculo de pilas", project: "p3", assignee: "u3",
    priority: "high", status: "submitted",
    dueDate: "2026-10-05", startDate: "2026-09-20",
    description: "Memoria de cálculo estructural de las pilas del puente, considerando cargas muertas, sismo y viento.",
    comments: [
      { id: "c22", userId: "u3", text: "Memoria entregada para revisión: incluye combinaciones de carga, sismo y viento. Los cálculos pasan con margen del 18%.", date: "2026-10-04" },
    ],
    createdBy: "u1", updatedBy: "u3", updatedAt: "2026-10-04",
  },
  {
    id: "t16", title: "Supervisión de armadura de losa de entrepiso", project: "p3", assignee: "u3",
    priority: "medium", status: "assigned",
    dueDate: "2026-10-18", startDate: "2026-10-01",
    description: "Supervisión de la armadura de la losa de entrepiso del tablero antes del vaciado.",
    comments: [],
    createdBy: "u1", updatedBy: "u3", updatedAt: "2026-10-03",
  },
];

// ------------------------------------------------------------
// Completar cada tarea con sus entregas, archivos e historial.
// El historial se deriva de los datos semilla para que la demo muestre
// un recorrido realista de cambios.
// ------------------------------------------------------------
function historyEvent(taskId: string, e: Omit<TaskEvent, "id" | "taskId">): TaskEvent {
  return { id: `${taskId}-h${Math.random().toString(36).slice(2, 8)}`, taskId, ...e };
}

function seedWork(task: TaskSeed): Pick<Task, "attachments" | "history" | "submissions"> {
  const history: TaskEvent[] = [];
  if (task.createdBy) {
    history.push(historyEvent(task.id, {
      userId: task.createdBy, type: "created",
      text: `Tarea creada y asignada a ${task.assignee}`, date: task.startDate,
    }));
  }
  if (task.status === "submitted" || task.status === "approved" || task.status === "returned") {
    history.push(historyEvent(task.id, {
      userId: task.assignee, type: "status_changed", from: "assigned", to: "submitted",
      text: "Trabajo entregado para revisión", date: task.updatedAt ?? task.dueDate,
    }));
  }
  if (task.status === "returned") {
    const returnComment = [...task.comments].reverse().find((c) => c.userId === task.createdBy);
    history.push(historyEvent(task.id, {
      userId: task.createdBy ?? task.assignee, type: "returned",
      text: returnComment?.text ?? "Devuelto para corrección",
      date: task.updatedAt ?? task.dueDate,
    }));
  }
  if (task.status === "approved") {
    history.push(historyEvent(task.id, {
      userId: task.createdBy ?? task.assignee, type: "status_changed",
      from: "submitted", to: "approved", text: "Trabajo aprobado",
      date: task.updatedAt ?? task.dueDate,
    }));
  }

  // Archivo de ejemplo en la entrega para tareas entregadas/aprobadas/devueltas.
  const hasDelivery =
    task.status === "submitted" || task.status === "approved" || task.status === "returned";
  const attachments = hasDelivery
    ? [{
        id: `${task.id}-att1`,
        name: `Informe_${task.title.replace(/\s+/g, "_").slice(0, 24)}.pdf`,
        type: "PDF",
        size: "1.2 MB",
        addedBy: task.assignee,
        date: task.updatedAt ?? task.dueDate,
      }]
    : [];

  // Entrega v1: snapshot de los archivos al momento de entregar.
  const submissions: TaskSubmission[] = hasDelivery
    ? [{
        id: `${task.id}-sub1`,
        taskId: task.id,
        version: 1,
        date: task.updatedAt ?? task.dueDate,
        submittedBy: task.assignee,
        attachments: attachments.map((a) => ({ ...a })),
      }]
    : [];

  return { attachments, history, submissions };
}

export const tasks: Task[] = tasksSeed.map((t) => ({ ...t, ...seedWork(t) }));

// ------------------------------------------------------------
// INFORMES FORMALES — se generan desde las tareas CON ENTREGA.
// Cada entrega deja una versión del informe (v1.0, v2.0…) con su
// propia copia de los archivos; al aprobar, el informe se sella
// como "Aprobado" y las devoluciones quedan como revisiones.
// ------------------------------------------------------------
const deliveredTasks = tasks.filter((t) => (t.submissions?.length ?? 0) > 0);

export const reports: Report[] = deliveredTasks.map((t) => ({
  id: `rep-${t.id}`,
  title: t.title,
  project: t.project,
  responsible: t.assignee,
  status: t.status === "approved" ? "approved" : "review",
  version: "1.0",
  updatedAt: t.updatedAt ?? t.dueDate,
  reviewStatus: t.status === "approved" ? "approved" : "pending",
  taskId: t.id,
}));

export const reportVersions: ReportVersion[] = reports.map((r) => {
  const task = tasks.find((t) => t.id === r.taskId);
  const files = (task?.submissions?.[task.submissions.length - 1]?.attachments ?? task?.attachments ?? [])
    .map((a) => ({ ...a }));
  const approved = r.status === "approved";
  return {
    id: `rv-${r.id}`,
    reportId: r.id,
    version: r.version,
    date: r.updatedAt,
    author: task?.assignee ?? r.responsible,
    status: "current",
    notes: approved ? "Entrega aprobada" : "Entrega enviada a revisión",
    files,
  };
});

export const reportReviews: ReportReview[] = reports.flatMap((r) => {
  const task = tasks.find((t) => t.id === r.taskId);
  if (!task || task.status !== "returned") return [];
  const returnNote = [...task.comments].reverse().find((c) => c.userId === task.createdBy);
  return [
    {
      id: `rr-${r.id}`,
      reportId: r.id,
      date: task.updatedAt ?? task.dueDate,
      reviewer: task.createdBy ?? task.assignee,
      observations: returnNote?.text ?? "Devuelta para corrección",
      status: "pending" as const,
    },
  ];
});

// ------------------------------------------------------------
// REUNIONES Y VISITAS (registradas como type "visit" en el calendario)
//
// CASO DEMOSTRACIÓN:
//   m1, m3, m4, m5 → participan Gerencia + Especialista (el especialista las ve)
//   m2, m6         → solo Gerencia (no las ve el especialista; caso de
//                    acceso concedido para min1 ligada a m2)
// ------------------------------------------------------------
export const meetings: Meeting[] = [
  { id: "m1", project: "p1", date: "2026-09-15", time: "09:00", topic: "Revisión de avance mensual", location: "Sala de reuniones A", participants: ["u1", "u3"], type: "meeting", files: [] },
  { id: "m2", project: "p1", date: "2026-09-18", time: "14:00", topic: "Revisión técnica de avances", location: "Sala de reuniones B", participants: ["u1"], type: "meeting", files: ["Agenda_Reunión.pdf"] },
  { id: "m3", project: "p3", date: "2026-09-22", time: "10:00", topic: "Revisión de planos de puente", location: "Oficina Central", participants: ["u1", "u3"], type: "meeting", files: [] },
  { id: "m4", project: "p1", date: "2026-09-25", time: "08:00", topic: "Inspección sector norte", location: "Obra - Sector Norte", participants: ["u1", "u3"], type: "visit", files: [] },
  { id: "m5", project: "p3", date: "2026-09-28", time: "07:30", topic: "Control de vaciado de concreto", location: "Puente Río Central", participants: ["u1", "u3"], type: "visit", files: [] },
  { id: "m6", project: "p1", date: "2026-09-30", time: "16:00", topic: "Coordinación interna de avances", location: "Oficina Central", participants: ["u1"], type: "meeting", files: [] },
];

export const fieldVisits: FieldVisit[] = [
  { id: "fv1", project: "p1", date: "2026-09-03", location: "Obra Residencial Sector A - Zona Norte", objective: "Verificar avance de obra gris y calidad de materiales", responsible: "u1", participants: ["u1", "u3"], observations: "Se observan avances conformes con el cronograma. Pendiente revisión de instalaciones eléctricas en piso 3.", photos: 8 },
  { id: "fv2", project: "p2", date: "2026-09-05", location: "Tramo Vial km 15-22", objective: "Evaluación del estado de la carpeta asfáltica existente", responsible: "u1", participants: ["u1", "u3"], observations: "Se identificaron 3 zonas de deterioro severo que requieren intervención inmediata.", photos: 12 },
  { id: "fv3", project: "p3", date: "2026-09-08", location: "Sitio de construcción Puente Río Central", objective: "Supervisión del proceso de cimentación", responsible: "u1", participants: ["u1", "u3"], observations: "Proceso de cimentación avanza según especificaciones. Se verificó densidad de acero de refuerzo.", photos: 15 },
];

// ------------------------------------------------------------
// DOCUMENTOS
// ------------------------------------------------------------
export const documents: DocumentItem[] = [
  { id: "d1", name: "Planos Arquitectónicos Rev.3", type: "PDF", project: "p1", date: "2026-09-01", user: "u1", status: "approved", size: "12.4 MB" },
  { id: "d2", name: "Estudio de Suelos - Informe Final", type: "PDF", project: "p2", date: "2026-09-05", user: "u1", status: "approved", size: "8.2 MB" },
  { id: "d3", name: "Especificaciones Técnicas Puente", type: "DOCX", project: "p3", date: "2026-09-06", user: "u3", status: "review", size: "3.1 MB" },
  { id: "d4", name: "Cronograma de Obra Actualizado", type: "XLSX", project: "p1", date: "2026-09-08", user: "u1", status: "current", size: "1.8 MB" },
  { id: "d5", name: "Contrato de Consultoría", type: "PDF", project: "p2", date: "2026-03-01", user: "u1", status: "approved", size: "2.5 MB" },
  { id: "d6", name: "Planos DWG - Puente", type: "DWG", project: "p3", date: "2026-09-07", user: "u3", status: "current", size: "45.2 MB" },
  { id: "d7", name: "Memoria de Cálculo Estructural", type: "PDF", project: "p4", date: "2026-09-02", user: "u1", status: "review", size: "6.8 MB" },
];

// ------------------------------------------------------------
// BITÁCORAS
// ------------------------------------------------------------
export const logEntries: LogEntry[] = [
  {
    id: "l1", project: "p1", date: "2026-09-08", user: "u1",
    content: "Se realizó revisión de avance en sector A. El contratista presenta retraso de 3 días.",
    status: "signed",
    location: "Obra Residencial Zona Norte - Sector A",
    reportNumber: "BIT-2026-047",
    startTime: "08:30", endTime: "12:00", duration: "3h 30min",
    objective: "Verificar avance de obra gris y cumplimiento de especificaciones técnicas",
    activities: "Recorrido por pisos 2 y 3. Revisión de instalaciones sanitarias. Control de calidad de mezcla de concreto en columnas.",
    observations: "El contratista presenta retraso de 3 días en instalaciones sanitarias. Se emitió llamado de atención formal por incumplimiento de cronograma.",
    participants: ["u1", "u3"],
    executedBy: "Gerencia Demo",
    reviewedBy: "Gerencia Demo",
    consultantName: "Gerencia Demo",
    specialty: "Supervisión de Obra",
    elaboratedBy: "Gerencia Demo",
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
    participants: ["u3", "u1"],
    executedBy: "Especialista Demo",
    reviewedBy: "Gerencia Demo",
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
    participants: ["u3", "u1"],
    executedBy: "Especialista Demo",
    reviewedBy: "Gerencia Demo",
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
  { id: "min1", project: "p1", date: "2026-09-18", responsible: "u1", meetingId: "m2", description: "Acta de la reunión de revisión técnica de avances. Se revisó el cronograma ejecutivo y los compromisos con el cliente." },
  { id: "min2", project: "p2", date: "2026-09-05", responsible: "u1", description: "Acta de coordinación con equipo de municipalidad. Se acordaron procedimientos de entrega de información técnica." },
  { id: "min3", project: "p3", date: "2026-09-08", responsible: "u3", description: "Acta de supervisión de vaciado de concreto. Se verificó cumplimiento de especificaciones técnicas del contrato." },
];

// ------------------------------------------------------------
// CORREOS (herramienta externa; el módulo se puede ocultar por permiso)
// ------------------------------------------------------------
export const emails: Email[] = [
  { id: "e1", sender: "Constructora ABC", recipient: "Gerencia Demo", subject: "Solicitud de aprobación de materiales - Acero de refuerzo", project: "p3", date: "2026-09-07", description: "Solicitud formal para aprobación de acero de refuerzo marca ACEREX, según especificaciones del contrato." },
  { id: "e2", sender: "Municipalidad Central", recipient: "Gerencia Demo", subject: "Entrega de cartografía digital actualizada", project: "p2", date: "2026-09-06", description: "Remisión de archivos de cartografía digital en formato shapefile para el proyecto vial." },
  { id: "e3", sender: "Laboratorio Estructural SA", recipient: "Especialista Demo", subject: "Resultados de ensayos de cilindros de concreto", project: "p3", date: "2026-09-09", description: "Informe de resultados de ensayos de compresión de cilindros de concreto a 7 y 28 días." },
];

export const activityFeed: ActivityItem[] = [
  { id: "a1", type: "task_completed", user: "u3", text: "completó la tarea", target: "Revisión de acero de refuerzo", project: "p3", time: "Hace 2 horas" },
  { id: "a2", type: "report_updated", user: "u1", text: "actualizó el informe", target: "Informe de Avance Septiembre 2026", project: "p1", time: "Hace 4 horas" },
  { id: "a3", type: "visit_created", user: "u1", text: "registró visita de campo en", target: "Puente Río Central", project: "p3", time: "Hace 6 horas" },
  { id: "a4", type: "task_created", user: "u1", text: "asignó la tarea", target: "Reunión con municipalidad", project: "p2", time: "Ayer" },
  { id: "a5", type: "document_uploaded", user: "u1", text: "subió el documento", target: "Estudio de Suelos - Informe Final", project: "p2", time: "Ayer" },
  { id: "a6", type: "meeting_scheduled", user: "u1", text: "programó reunión:", target: "Revisión de avance mensual", project: "p1", time: "Hace 2 días" },
  { id: "a7", type: "task_created", user: "u3", text: "entregó la tarea", target: "Memoria de cálculo de pilas", project: "p3", time: "Hace 3 días" },
  { id: "a8", type: "task_created", user: "u1", text: "devolvió la tarea", target: "Informe de topografía del tramo 12", project: "p2", time: "Hace 4 días" },
];
