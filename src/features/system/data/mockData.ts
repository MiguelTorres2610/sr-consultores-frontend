// Current date context: 2026-09-10
export const users = [
  { id: "u1", name: "Carlos Martínez", email: "carlos@srconsultores.com", password: "admin123", roleId: "role1", role: "Gerente de Proyecto", avatar: "CM", status: "active", color: "#0EA5E9" },
  { id: "u2", name: "Ana López", email: "ana@srconsultores.com", password: "gerente123", roleId: "role2", role: "Consultora Senior", avatar: "AL", status: "active", color: "#16A34A" },
  { id: "u3", name: "Roberto García", email: "roberto@srconsultores.com", password: "gerente123", roleId: "role2", role: "Ingeniero Civil", avatar: "RG", status: "active", color: "#F59E0B" },
  { id: "u4", name: "María Rodríguez", email: "maria@srconsultores.com", password: "consul123", roleId: "role3", role: "Analista", avatar: "MR", status: "active", color: "#8B5CF6" },
  { id: "u5", name: "Luis Fernández", email: "luis@srconsultores.com", password: "consul123", roleId: "role3", role: "Consultor Junior", avatar: "LF", status: "inactive", color: "#EC4899" },
];

export const projects = [
  {
    id: "p1",
    name: "Supervisión de Proyecto Residencial",
    description: "Supervisión técnica y administrativa de conjunto habitacional de 120 unidades en zona norte.",
    status: "active",
    startDate: "2026-01-15",
    endDate: "2027-06-30",
    progress: 68,
    manager: "u1",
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
    manager: "u3",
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
    manager: "u4",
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
    tasks: 22,
    tasksCompleted: 22,
    color: "#64748B",
  },
];

export const tasks = [
  { id: "t1", title: "Revisión de planos estructurales", project: "p1", assignee: "u1", priority: "high", status: "in_progress", progress: 75, dueDate: "2026-10-15", startDate: "2026-09-01", description: "Análisis y revisión técnica de los planos estructurales proporcionados por el contratista.", comment: "Revisar con especial atención las notas de la sección 3B del plano de cimentación." },
  { id: "t2", title: "Informe mensual de avance", project: "p1", assignee: "u2", priority: "high", status: "review", progress: 90, dueDate: "2026-09-30", startDate: "2026-09-20", description: "Elaboración del informe mensual de avance de obra para presentar al cliente.", comment: "Incluir fotografías del avance en sector B y actualizar tabla de progreso." },
  { id: "t3", title: "Visita de inspección - Sector A", project: "p1", assignee: "u3", priority: "medium", status: "assigned", progress: 0, dueDate: "2026-09-22", startDate: "2026-09-22", description: "Inspección de calidad en el sector A del proyecto residencial.", comment: "" },
  { id: "t4", title: "Análisis de suelos - Tramo 12", project: "p2", assignee: "u2", priority: "high", status: "finished", progress: 100, dueDate: "2026-09-05", startDate: "2026-08-20", description: "Análisis geotécnico del tramo 12 de la vía en evaluación.", comment: "Coordinar con laboratorio para entrega de resultados en 5 días hábiles." },
  { id: "t5", title: "Reunión con municipalidad", project: "p2", assignee: "u1", priority: "medium", status: "active_task", progress: 20, dueDate: "2026-09-18", startDate: "2026-09-10", description: "Reunión de coordinación con equipo técnico de la municipalidad.", comment: "Preparar presentación ejecutiva de avances del tramo norte." },
  { id: "t6", title: "Control de calidad cimentación", project: "p3", assignee: "u3", priority: "critical", status: "overdue", progress: 60, dueDate: "2026-09-08", startDate: "2026-08-25", description: "Supervisión y control de calidad en el proceso de cimentación del puente.", comment: "Verificar densidad del acero instalado según especificaciones del diseñador." },
  { id: "t7", title: "Revisión de acero de refuerzo", project: "p3", assignee: "u4", priority: "high", status: "finished", progress: 100, dueDate: "2026-09-01", startDate: "2026-08-20", description: "Verificación de especificaciones de acero de refuerzo instalado.", comment: "" },
  { id: "t8", title: "Medición topográfica", project: "p3", assignee: "u3", priority: "medium", status: "review", progress: 85, dueDate: "2026-09-25", startDate: "2026-09-15", description: "Levantamiento topográfico de avance de obra.", comment: "Usar coordenadas del hito BM-07 como referencia de nivelación." },
  { id: "t9", title: "Evaluación estructural Ed. Central", project: "p4", assignee: "u4", priority: "high", status: "assigned", progress: 0, dueDate: "2026-09-30", startDate: "2026-09-20", description: "Evaluación técnica del edificio central del distrito comercial.", comment: "Solicitar planos as-built al propietario antes de iniciar la evaluación." },
  { id: "t10", title: "Recopilación de documentación", project: "p1", assignee: "u2", priority: "low", status: "finished", progress: 100, dueDate: "2026-09-05", startDate: "2026-09-01", description: "Recopilación y organización de documentación técnica del proyecto.", comment: "" },
];

export const reports = [
  { id: "r1", title: "Informe de Avance Septiembre 2026", project: "p1", responsible: "u2", status: "review", version: "2.1", updatedAt: "2026-09-08", reviewStatus: "pending" },
  { id: "r2", title: "Informe Técnico de Suelos", project: "p2", responsible: "u2", status: "approved", version: "1.0", updatedAt: "2026-09-05", reviewStatus: "approved" },
  { id: "r3", title: "Informe de Supervisión Q3", project: "p3", responsible: "u3", status: "draft", version: "1.2", updatedAt: "2026-09-09", reviewStatus: "pending" },
  { id: "r4", title: "Informe Final de Auditoría", project: "p4", responsible: "u4", status: "review", version: "1.0", updatedAt: "2026-09-07", reviewStatus: "in_review" },
];

export const reportVersions = [
  { id: "rv1", reportId: "r1", version: "1.0", date: "2026-08-01", author: "u2", status: "superseded", notes: "Versión inicial" },
  { id: "rv2", reportId: "r1", version: "1.1", date: "2026-08-15", author: "u2", status: "superseded", notes: "Correcciones menores de formato" },
  { id: "rv3", reportId: "r1", version: "2.0", date: "2026-09-01", author: "u1", status: "superseded", notes: "Revisión completa con nuevos datos de avance" },
  { id: "rv4", reportId: "r1", version: "2.1", date: "2026-09-08", author: "u2", status: "current", notes: "Incorporación de observaciones del revisor" },
];

export const reportReviews = [
  { id: "rr1", reportId: "r1", date: "2026-08-20", reviewer: "u1", observations: "Se requiere incorporar fotografías del avance en sector B y actualizar tabla de progreso.", status: "addressed" },
  { id: "rr2", reportId: "r1", date: "2026-09-05", reviewer: "u1", observations: "Falta incluir el cronograma actualizado de actividades pendientes para octubre.", status: "pending" },
];

export const meetings = [
  { id: "m1", project: "p1", date: "2026-09-15", time: "09:00", topic: "Revisión de avance mensual", location: "Sala de reuniones A", participants: ["u1", "u2", "u3"], type: "meeting", files: [] as string[] },
  { id: "m2", project: "p2", date: "2026-09-18", time: "14:00", topic: "Coordinación con municipalidad", location: "Municipalidad - Sala Técnica", participants: ["u1", "u2"], type: "meeting", files: ["Agenda_Reunión.pdf"] },
  { id: "m3", project: "p3", date: "2026-09-22", time: "10:00", topic: "Revisión de planos de puente", location: "Oficina Central", participants: ["u1", "u3", "u4"], type: "meeting", files: [] as string[] },
  { id: "m4", project: "p1", date: "2026-09-25", time: "08:00", topic: "Inspección sector norte", location: "Obra - Sector Norte", participants: ["u1", "u3"], type: "visit", files: [] as string[] },
  { id: "m5", project: "p3", date: "2026-09-28", time: "07:30", topic: "Control de vaciado de concreto", location: "Puente Río Central", participants: ["u3", "u4"], type: "visit", files: [] as string[] },
];

export const fieldVisits = [
  { id: "fv1", project: "p1", date: "2026-09-03", location: "Obra Residencial Sector A - Zona Norte", objective: "Verificar avance de obra gris y calidad de materiales", responsible: "u3", observations: "Se observan avances conformes con el cronograma. Pendiente revisión de instalaciones eléctricas en piso 3.", photos: 8 },
  { id: "fv2", project: "p2", date: "2026-09-05", location: "Tramo Vial km 15-22", objective: "Evaluación del estado de la carpeta asfáltica existente", responsible: "u2", observations: "Se identificaron 3 zonas de deterioro severo que requieren intervención inmediata.", photos: 12 },
  { id: "fv3", project: "p3", date: "2026-09-08", location: "Sitio de construcción Puente Río Central", objective: "Supervisión del proceso de cimentación", responsible: "u3", observations: "Proceso de cimentación avanza según especificaciones. Se verificó densidad de acero de refuerzo.", photos: 15 },
];

export const documents = [
  { id: "d1", name: "Planos Arquitectónicos Rev.3", type: "PDF", project: "p1", date: "2026-09-01", user: "u1", status: "approved", size: "12.4 MB" },
  { id: "d2", name: "Estudio de Suelos - Informe Final", type: "PDF", project: "p2", date: "2026-09-05", user: "u2", status: "approved", size: "8.2 MB" },
  { id: "d3", name: "Especificaciones Técnicas Puente", type: "DOCX", project: "p3", date: "2026-09-06", user: "u3", status: "review", size: "3.1 MB" },
  { id: "d4", name: "Cronograma de Obra Actualizado", type: "XLSX", project: "p1", date: "2026-09-08", user: "u1", status: "current", size: "1.8 MB" },
  { id: "d5", name: "Contrato de Consultoría", type: "PDF", project: "p2", date: "2026-03-01", user: "u4", status: "approved", size: "2.5 MB" },
  { id: "d6", name: "Planos DWG - Puente", type: "DWG", project: "p3", date: "2026-09-07", user: "u3", status: "current", size: "45.2 MB" },
  { id: "d7", name: "Memoria de Cálculo Estructural", type: "PDF", project: "p4", date: "2026-09-02", user: "u4", status: "review", size: "6.8 MB" },
];

export const logEntries = [
  {
    id: "l1", project: "p1", date: "2026-09-08", user: "u1",
    content: "Se realizó revisión de avance en sector A. El contratista presenta retraso de 3 días.",
    status: "signed",
    // Structured bitácora fields
    location: "Obra Residencial Zona Norte - Sector A",
    reportNumber: "BIT-2026-047",
    startTime: "08:30", endTime: "12:00", duration: "3h 30min",
    objective: "Verificar avance de obra gris y cumplimiento de especificaciones técnicas",
    activities: "Recorrido por pisos 2 y 3. Revisión de instalaciones sanitarias. Control de calidad de mezcla de concreto en columnas.",
    observations: "El contratista presenta retraso de 3 días en instalaciones sanitarias. Se emitió llamado de atención formal por incumplimiento de cronograma.",
    participants: ["u1", "u3"],
    executedBy: "Carlos Martínez",
    reviewedBy: "Ana López",
    consultantName: "Carlos Martínez",
    specialty: "Supervisión de Obra",
    elaboratedBy: "Carlos Martínez",
    generatedDoc: "Bitacora_BIT-2026-047_generada.pdf",
    signedDoc: "Bitacora_BIT-2026-047_firmada.pdf",
  },
  {
    id: "l2", project: "p1", date: "2026-09-05", user: "u2",
    content: "Recepción de planos revisados por el calculista estructural.",
    status: "generated",
    location: "Oficina Central SR Consultores",
    reportNumber: "BIT-2026-046",
    startTime: "09:00", endTime: "11:30", duration: "2h 30min",
    objective: "Revisión y aceptación de planos corregidos por calculista estructural",
    activities: "Análisis detallado de planos revisados. Verificación de incorporación de observaciones previas. Aprobación de cambios.",
    observations: "Los planos revisados incorporan correctamente las observaciones del informe anterior. Se aprueban para construcción.",
    participants: ["u2", "u1"],
    executedBy: "Ana López",
    reviewedBy: "Carlos Martínez",
    consultantName: "Ana López",
    specialty: "Consultoría Estructural",
    elaboratedBy: "Ana López",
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
    participants: ["u3", "u4"],
    executedBy: "Roberto García",
    reviewedBy: "Carlos Martínez",
    consultantName: "Roberto García",
    specialty: "Supervisión de Obras Civiles",
    elaboratedBy: "Roberto García",
    generatedDoc: "Bitacora_BIT-2026-049_generada.pdf",
    signedDoc: "",
  },
];

export const minutes = [
  { id: "min1", project: "p1", date: "2026-09-08", responsible: "u1", description: "Acta de reunión de coordinación mensual. Se revisó avance de obra y se establecieron compromisos para el próximo período." },
  { id: "min2", project: "p2", date: "2026-09-05", responsible: "u2", description: "Acta de coordinación con equipo de municipalidad. Se acordaron procedimientos de entrega de información técnica." },
  { id: "min3", project: "p3", date: "2026-09-08", responsible: "u3", description: "Acta de supervisión de vaciado de concreto. Se verificó cumplimiento de especificaciones técnicas del contrato." },
];

export const emails = [
  { id: "e1", sender: "Constructora ABC", recipient: "Carlos Martínez", subject: "Solicitud de aprobación de materiales - Acero de refuerzo", project: "p3", date: "2026-09-07", description: "Solicitud formal para aprobación de acero de refuerzo marca ACEREX, según especificaciones del contrato." },
  { id: "e2", sender: "Municipalidad Central", recipient: "Ana López", subject: "Entrega de cartografía digital actualizada", project: "p2", date: "2026-09-06", description: "Remisión de archivos de cartografía digital en formato shapefile para el proyecto vial." },
  { id: "e3", sender: "Laboratorio Estructural SA", recipient: "Roberto García", subject: "Resultados de ensayos de cilindros de concreto", project: "p3", date: "2026-09-09", description: "Informe de resultados de ensayos de compresión de cilindros de concreto a 7 y 28 días." },
];

export const roles = [
  {
    id: "role1",
    name: "Administrador",
    description: "Acceso completo al sistema",
    permissions: 24,
    perms: {
      "Ver proyectos": true, "Crear proyectos": true, "Editar proyectos": true, "Eliminar proyectos": true,
      "Ver tareas": true, "Crear tareas": true, "Asignar tareas": true, "Editar tareas": true,
      "Ver informes": true, "Crear informes": true, "Revisar informes": true, "Aprobar informes": true,
      "Gestionar documentos": true, "Ver bitácoras": true, "Crear bitácoras": true,
      "Ver reuniones": true, "Crear reuniones": true, "Ver visitas": true, "Crear visitas": true,
      "Ver correos": true, "Registrar correos": true, "Gestionar usuarios": true, "Gestionar roles": true, "Configuración": true,
    }
  },
  {
    id: "role2",
    name: "Gerente de Proyecto",
    description: "Gestión completa de proyectos asignados",
    permissions: 18,
    perms: {
      "Ver proyectos": true, "Crear proyectos": true, "Editar proyectos": true, "Eliminar proyectos": false,
      "Ver tareas": true, "Crear tareas": true, "Asignar tareas": true, "Editar tareas": true,
      "Ver informes": true, "Crear informes": true, "Revisar informes": true, "Aprobar informes": false,
      "Gestionar documentos": true, "Ver bitácoras": true, "Crear bitácoras": true,
      "Ver reuniones": true, "Crear reuniones": true, "Ver visitas": true, "Crear visitas": true,
      "Ver correos": true, "Registrar correos": true, "Gestionar usuarios": false, "Gestionar roles": false, "Configuración": false,
    }
  },
  {
    id: "role3",
    name: "Consultor",
    description: "Acceso a tareas e informes de proyectos asignados",
    permissions: 12,
    perms: {
      "Ver proyectos": true, "Crear proyectos": false, "Editar proyectos": false, "Eliminar proyectos": false,
      "Ver tareas": true, "Crear tareas": true, "Asignar tareas": false, "Editar tareas": true,
      "Ver informes": true, "Crear informes": true, "Revisar informes": false, "Aprobar informes": false,
      "Gestionar documentos": true, "Ver bitácoras": true, "Crear bitácoras": true,
      "Ver reuniones": true, "Crear reuniones": false, "Ver visitas": true, "Crear visitas": true,
      "Ver correos": true, "Registrar correos": true, "Gestionar usuarios": false, "Gestionar roles": false, "Configuración": false,
    }
  },
];

export const activityFeed = [
  { id: "a1", type: "task_completed", user: "u3", text: "completó la tarea", target: "Revisión de acero de refuerzo", project: "p3", time: "Hace 2 horas" },
  { id: "a2", type: "report_updated", user: "u2", text: "actualizó el informe", target: "Informe de Avance Septiembre 2026", project: "p1", time: "Hace 4 horas" },
  { id: "a3", type: "visit_created", user: "u3", text: "registró visita de campo en", target: "Puente Río Central", project: "p3", time: "Hace 6 horas" },
  { id: "a4", type: "task_created", user: "u1", text: "asignó la tarea", target: "Reunión con municipalidad", project: "p2", time: "Ayer" },
  { id: "a5", type: "document_uploaded", user: "u2", text: "subió el documento", target: "Estudio de Suelos - Informe Final", project: "p2", time: "Ayer" },
  { id: "a6", type: "meeting_scheduled", user: "u1", text: "programó reunión:", target: "Revisión de avance mensual", project: "p1", time: "Hace 2 días" },
];
