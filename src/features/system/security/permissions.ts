// Catálogo maestro de permisos del prototipo.
// DEBE ser la única fuente de verdad: Sidebar, página de Roles y accessControl
// leen de aquí. Los identificadores son de máquina (estables para la futura API/BD)
// y las etiquetas son las que se muestran en la interfaz.
export const PERMISSIONS = [
  // Proyectos
  { key: "PROJECT_VIEW", label: "Ver proyectos", category: "Proyectos" },
  { key: "PROJECT_VIEW_ALL", label: "Ver todos los proyectos", category: "Proyectos" },
  { key: "PROJECT_CREATE", label: "Crear proyectos", category: "Proyectos" },
  { key: "PROJECT_EDIT", label: "Editar proyectos", category: "Proyectos" },
  { key: "PROJECT_DELETE", label: "Eliminar proyectos", category: "Proyectos" },
  // Tareas
  { key: "TASK_VIEW", label: "Ver tareas", category: "Tareas" },
  { key: "TASK_CREATE", label: "Crear tareas", category: "Tareas" },
  { key: "TASK_ASSIGN", label: "Asignar tareas", category: "Tareas" },
  { key: "TASK_UPDATE", label: "Editar tareas", category: "Tareas" },
  { key: "TASK_UPDATE_OWN", label: "Actualizar mis tareas", category: "Tareas" },
  // Informes
  { key: "REPORT_VIEW", label: "Ver informes", category: "Informes" },
  { key: "REPORT_CREATE", label: "Crear informes", category: "Informes" },
  { key: "REPORT_REVIEW", label: "Revisar informes", category: "Informes" },
  { key: "REPORT_APPROVE", label: "Aprobar informes", category: "Informes" },
  // Documentación
  { key: "DOC_VIEW", label: "Ver documentación", category: "Documentación" },
  { key: "DOC_MANAGE", label: "Gestionar documentos", category: "Documentación" },
  { key: "LOG_VIEW", label: "Ver bitácoras", category: "Documentación" },
  { key: "LOG_CREATE", label: "Crear bitácoras", category: "Documentación" },
  { key: "MINUTE_VIEW", label: "Ver actas", category: "Documentación" },
  { key: "MINUTE_CREATE", label: "Crear actas", category: "Documentación" },
  // Actividades
  { key: "MEETING_VIEW", label: "Ver reuniones", category: "Actividades" },
  { key: "MEETING_CREATE", label: "Crear reuniones", category: "Actividades" },
  { key: "VISIT_VIEW", label: "Ver visitas", category: "Actividades" },
  { key: "VISIT_CREATE", label: "Crear visitas", category: "Actividades" },
  { key: "CALENDAR_VIEW", label: "Ver calendario", category: "Actividades" },
  // Correos (módulo externo, se puede ocultar quitando este permiso)
  { key: "EMAIL_VIEW", label: "Ver correos", category: "Correos" },
  { key: "EMAIL_REGISTER", label: "Registrar correos", category: "Correos" },
  // Accesos
  { key: "ACCESS_GRANT", label: "Gestionar accesos", category: "Accesos" },
  // Análisis
  { key: "ANALYTICS_VIEW", label: "Ver reportes y carga de trabajo", category: "Análisis" },
  // Administración
  { key: "USER_MANAGE", label: "Gestionar usuarios", category: "Administración" },
  { key: "ROLE_MANAGE", label: "Gestionar roles", category: "Administración" },
  { key: "SETTINGS", label: "Configuración", category: "Administración" },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const PERMISSION_KEYS: PermissionKey[] = PERMISSIONS.map((p) => p.key);

export const PERMISSION_CATEGORIES = Array.from(new Set(PERMISSIONS.map((p) => p.category)));

export function permissionLabel(key: string): string {
  return PERMISSIONS.find((p) => p.key === key)?.label ?? key;
}
