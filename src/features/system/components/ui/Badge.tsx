interface BadgeProps {
  status: string;
  size?: "sm" | "md";
}

const configs: Record<string, { label: string; classes: string }> = {
  // Project statuses
  active: { label: "Activo", classes: "bg-green-50 text-green-700 ring-1 ring-green-200" },
  in_progress: { label: "En progreso", classes: "bg-blue-50 text-blue-700 ring-1 ring-blue-200" },
  paused: { label: "En progreso", classes: "bg-blue-50 text-blue-700 ring-1 ring-blue-200" }, // legacy alias
  completed: { label: "Finalizado", classes: "bg-slate-100 text-slate-600 ring-1 ring-slate-200" },
  // Task statuses (flujo Classroom)
  assigned: { label: "Asignada", classes: "bg-sky-50 text-sky-700 ring-1 ring-sky-200" },
  submitted: { label: "Pendiente de confirmación", classes: "bg-purple-50 text-purple-700 ring-1 ring-purple-200" },
  returned: { label: "Devuelta", classes: "bg-amber-50 text-amber-700 ring-1 ring-amber-200" },
  overdue: { label: "Atrasada", classes: "bg-red-50 text-red-700 ring-1 ring-red-200" },
  // Legacy (informes / datos antiguos)
  active_task: { label: "Activa", classes: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200" },
  pending: { label: "Pendiente", classes: "bg-slate-50 text-slate-600 ring-1 ring-slate-200" },
  review: { label: "En revisión", classes: "bg-purple-50 text-purple-700 ring-1 ring-purple-200" },
  finished: { label: "Finalizada", classes: "bg-green-50 text-green-700 ring-1 ring-green-200" },
  // Report / doc statuses
  approved: { label: "Aprobada", classes: "bg-green-50 text-green-700 ring-1 ring-green-200" },
  draft: { label: "Borrador", classes: "bg-slate-50 text-slate-500 ring-1 ring-slate-200" },
  // Log statuses
  generated: { label: "Generada", classes: "bg-amber-50 text-amber-700 ring-1 ring-amber-200" },
  signed: { label: "Firmada", classes: "bg-green-50 text-green-700 ring-1 ring-green-200" },
  // Priority
  critical: { label: "Crítica", classes: "bg-red-50 text-red-700 ring-1 ring-red-200" },
  high: { label: "Alta", classes: "bg-orange-50 text-orange-700 ring-1 ring-orange-200" },
  medium: { label: "Media", classes: "bg-amber-50 text-amber-600 ring-1 ring-amber-200" },
  low: { label: "Baja", classes: "bg-slate-50 text-slate-500 ring-1 ring-slate-200" },
  // Misc
  addressed: { label: "Atendida", classes: "bg-green-50 text-green-700 ring-1 ring-green-200" },
  access_active: { label: "Activo", classes: "bg-green-50 text-green-700 ring-1 ring-green-200" },
  access_revoked: { label: "Revocado", classes: "bg-red-50 text-red-700 ring-1 ring-red-200" },
  superseded: { label: "Reemplazada", classes: "bg-slate-100 text-slate-500 ring-1 ring-slate-200" },
  current: { label: "Vigente", classes: "bg-blue-50 text-blue-700 ring-1 ring-blue-200" },
  in_review: { label: "En revisión", classes: "bg-purple-50 text-purple-700 ring-1 ring-purple-200" },
};

export default function Badge({ status, size = "md" }: BadgeProps) {
  const cfg = configs[status] || { label: status, classes: "bg-slate-100 text-slate-600 ring-1 ring-slate-200" };
  const sizeClass = size === "sm" ? "text-[10px] px-1.5 py-0.5" : "text-xs px-2 py-1";
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sizeClass} ${cfg.classes}`}>
      {cfg.label}
    </span>
  );
}
