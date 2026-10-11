import { Fragment, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Badge from "@/features/system/components/ui/Badge";
import Button from "@/features/system/components/ui/Button";
import WizardModal from "@/features/system/components/ui/WizardModal";
import TimeBar, { calcTimeProgress } from "@/features/system/components/ui/TimeBar";
import Avatar from "@/features/system/components/ui/Avatar";
import RestrictedNotice from "@/features/system/components/access/RestrictedNotice";
import { useWizardValidation } from "@/features/system/components/ui/useWizardValidation";
import { useData } from "@/features/system/context/DataContext";
import { useAccess } from "@/features/system/security/useAccess";
import { newId } from "@/features/system/services/repository";
import { isOverdueTask } from "@/features/system/security/accessControl";
import type { Task, TaskStatus, TaskEventType } from "@/features/system/data/types";

const thCls = "px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider";
const tdCls = "px-4 py-3 text-sm text-slate-700";
const inputCls = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400";

// Flujo Classroom: assigned → submitted → approved | returned
const ALL_STATUSES: TaskStatus[] = ["assigned", "submitted", "returned", "approved"];
const STATUS_LABELS: Record<TaskStatus, string> = {
  assigned: "Asignada",
  submitted: "Pendiente de confirmación",
  returned: "Devuelta",
  approved: "Aprobada",
};
const STATUS_COLORS: Record<TaskStatus, string> = {
  assigned: "#0EA5E9",
  submitted: "#8B5CF6",
  returned: "#F59E0B",
  approved: "#16A34A",
};

export default function Tasks() {
  const { id: taskIdParam } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state } = useData();
  const access = useAccess();

  const [view, setView] = useState<"list" | "kanban">("list");
  const [search, setSearch] = useState("");
  const [filterProject, setFilterProject] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [taskId, setTaskId] = useState(taskIdParam || "");

  const userTasks = access.tasks;
  const userProjects = access.projects;

  const q = search.trim().toLowerCase();
  const filtered = userTasks.filter((t) => {
    const mp = filterProject === "all" || t.project === filterProject;
    const ms = filterStatus === "all" || t.status === filterStatus;
    const mpr = filterPriority === "all" || t.priority === filterPriority;
    const mq = !q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    return mp && ms && mpr && mq;
  });

  const activeColumns = ALL_STATUSES.filter((c) => userTasks.some((t) => t.status === c));
  const canCreateTask = access.hasPermission("TASK_CREATE") && userProjects.some((p) => access.canManageProject(p.id));

  if (taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) {
      return (
        <RestrictedNotice
          title="Tarea no encontrada"
          message="La tarea que buscas no existe o fue eliminada."
        />
      );
    }

    const canSeeTask = userTasks.some((t) => t.id === task.id);
    if (!canSeeTask) {
      return (
        <RestrictedNotice
          title="No tienes acceso a esta tarea"
          message="Esta tarea pertenece a un proyecto o asignación fuera de tu alcance."
        />
      );
    }

    return (
      <TaskDetail
        task={task}
        onBack={() => {
          setTaskId("");
          if (taskIdParam) navigate("/app/tasks");
        }}
      />
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative">
            <svg className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar tareas..."
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600 w-44"
            />
          </div>
          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600"
          >
            <option value="all">Todos los proyectos ({userProjects.length})</option>
            {userProjects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600"
          >
            <option value="all">Todos los estados</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600"
          >
            <option value="all">Todas las prioridades</option>
            {["critical", "high", "medium", "low"].map((p) => (
              <option key={p} value={p}>
                {p === "critical" ? "Crítica" : p === "high" ? "Alta" : p === "medium" ? "Media" : "Baja"}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          {(["list", "kanban"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                view === v ? "bg-sky-500 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {v === "list" ? "Lista" : "Kanban"}
            </button>
          ))}
          {canCreateTask && (
            <Button size="sm" onClick={() => setShowModal(true)}>
              Nueva tarea
            </Button>
          )}
        </div>
      </div>

      {view === "list" ? (
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
          <table className="w-full">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>
                {["Tarea", "Proyecto", "Responsable", "Prioridad", "Estado", "Tiempo restante"].map((h) => (
                  <th key={h} className={thCls}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((t, i) => {
                const project = state.projects.find((p) => p.id === t.project);
                const tp = calcTimeProgress(t.startDate, t.dueDate, t.status === "approved");
                const overdue = isOverdueTask(t);
                return (
                  <motion.tr
                    key={t.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { delay: i * 0.03 } }}
                    onClick={() => setTaskId(t.id)}
                    className="hover:bg-slate-50/50 cursor-pointer transition-colors"
                  >
                    <td className={tdCls}><span className="font-medium text-slate-800">{t.title}</span></td>
                    <td className={tdCls}><span className="text-slate-400 text-xs">{project?.name}</span></td>
                    <td className={tdCls}><Avatar userId={t.assignee} size="xs" showName /></td>
                    <td className={tdCls}><Badge status={t.priority} size="sm" /></td>
                    <td className={tdCls}>
                      <div className="flex flex-wrap items-center gap-1">
                        <Badge status={t.status} size="sm" />
                        {overdue && <Badge status="overdue" size="sm" />}
                      </div>
                    </td>
                    <td className={tdCls}>
                      <div className="min-w-[100px]">
                        <TimeBar startDate={t.startDate} endDate={t.dueDate} completed={t.status === "approved"} size="sm" />
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-400">
              No se encontraron tareas según los filtros o la búsqueda.
            </div>
          )}
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {activeColumns.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col);
            return (
              <div key={col} className="bg-slate-50 rounded-xl p-3 min-w-[200px]">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[col] }} />
                  <span className="text-xs font-semibold text-slate-600">{STATUS_LABELS[col]}</span>
                  <span className="ml-auto text-xs text-slate-400 bg-white px-1.5 py-0.5 rounded-full border border-slate-200">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {colTasks.map((t) => {
                    const project = state.projects.find((p) => p.id === t.project);
                    const tp = calcTimeProgress(t.startDate, t.dueDate, t.status === "approved");
                    return (
                      <div
                        key={t.id}
                        onClick={() => setTaskId(t.id)}
                        className="bg-white rounded-lg border border-slate-100 p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                      >
                        <p className="text-xs font-medium text-slate-700 mb-1">{t.title}</p>
                        <p className="text-[10px] text-slate-400 mb-2">{project?.name}</p>
                        <div className="flex items-center justify-between mb-2">
                          <Badge status={t.priority} size="sm" />
                          <Avatar userId={t.assignee} size="xs" />
                        </div>
                        <p className="text-[10px] font-medium" style={{ color: tp.color }}>{tp.label}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <TaskWizard onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}

const EVENT_LABELS: Record<TaskEventType, string> = {
  created: "Tarea creada",
  assigned: "Reasignada",
  status_changed: "Cambio de estado",
  returned: "Devuelta con observaciones",
  attachment: "Archivo adjunto",
};

function eventDescription(e: { type: TaskEventType; from?: string; to?: string; text?: string; fileName?: string }): string {
  if (e.type === "status_changed" && e.from && e.to) {
    return `${STATUS_LABELS[e.from as TaskStatus] ?? e.from} → ${STATUS_LABELS[e.to as TaskStatus] ?? e.to}`;
  }
  if (e.type === "attachment" && e.fileName) return `Adjuntó "${e.fileName}"`;
  return EVENT_LABELS[e.type];
}

// ------------------------------------------------------------
// DETALLE DE TAREA — flujo Classroom: trabajo + entrega + revisión
// ------------------------------------------------------------
function TaskDetail({ task, onBack }: { task: Task; onBack: () => void }) {
  const { state, saveTask, addTaskAttachment, removeTaskAttachment, notify } = useData();
  const access = useAccess();
  const navigate = useNavigate();

  const [commentText, setCommentText] = useState("");
  const [returnMode, setReturnMode] = useState(false);
  const [returnNote, setReturnNote] = useState("");

  const project = state.projects.find((p) => p.id === task.project);
  const actor = access.userId;
  const today = new Date().toISOString().slice(0, 10);
  const tp = calcTimeProgress(task.startDate, task.dueDate, task.status === "approved");
  const overdue = isOverdueTask(task);
  const submissions = [...(task.submissions ?? [])].sort((a, b) => a.version - b.version);
  const latestSubmission = submissions[submissions.length - 1];
  const linkedReport = state.reports.find((r) => r.taskId === task.id);

  const canUpdate = access.canUpdateTask(task);
  const canSubmit = access.canSubmitTask(task);
  const canReview = access.canReviewTask(task);
  // El asignado sube sus archivos mientras la tarea está viva (no entregada ni aprobada).
  const isAssignee = actor === task.assignee;
  const workEditable =
    isAssignee &&
    access.hasPermission("TASK_UPDATE_OWN") &&
    (task.status === "assigned" || task.status === "returned");

  function apply(patch: Partial<Task>) {
    if (!actor) return;
    const next: Task = { ...task, ...patch, updatedBy: actor, updatedAt: today };
    saveTask(next, actor);
  }

  function submitWork() {
    apply({ status: "submitted" });
  }

  function approve() {
    apply({ status: "approved" });
    setReturnMode(false);
    setReturnNote("");
  }

  function confirmReturn() {
    const note = returnNote.trim();
    const comments = note
      ? [...task.comments, { id: newId("c"), userId: actor ?? "", text: note, date: today }]
      : task.comments;
    apply({ status: "returned", comments });
    setReturnMode(false);
    setReturnNote("");
  }

  function attachFile(file: File) {
    if (!actor || !workEditable) return;
    const size = file.size < 1024 * 1024
      ? `${Math.max(1, Math.round(file.size / 1024))} KB`
      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
    addTaskAttachment(
      task.id,
      {
        name: file.name,
        type: (file.name.split(".").pop() || "FILE").toUpperCase(),
        size,
        addedBy: actor,
        date: today,
      },
      actor
    );
  }

  function dropAttachment(attId: string) {
    if (!actor || !workEditable) return;
    removeTaskAttachment(task.id, attId, actor);
  }

  function addComment() {
    const text = commentText.trim();
    if (!text || !actor || !canUpdate) return;
    saveTask(
      { ...task, comments: [...task.comments, { id: newId("c"), userId: actor, text, date: today }], updatedBy: actor, updatedAt: today },
      actor
    );
    setCommentText("");
    // Notificar a la otra parte de la conversación
    const other = actor === task.assignee ? (project?.manager ?? task.createdBy) : task.assignee;
    if (other && other !== actor) {
      notify({
        userId: other,
        title: "Nuevo comentario en una tarea",
        body: `${task.title}: "${text.length > 70 ? text.slice(0, 70) + "…" : text}"`,
        type: "TASK",
        resourceType: "TASK",
        resourceId: task.id,
      });
    }
  }

  const showActions = canSubmit || canReview;

  // Historial real de eventos de la tarea (más reciente arriba)
  const history = [...(task.history ?? [])].sort((a, b) => (a.date < b.date ? 1 : -1));

  // Observaciones de la última devolución (para destacárselas al asignado)
  const lastReturn = (task.history ?? [])
    .filter((e) => e.type === "returned")
    .sort((a, b) => (a.date < b.date ? 1 : -1))[0];

  // Posición en el flujo: Asignada (0) → Pendiente de confirmación (1) → Aprobada (2)
  const flowIndex =
    task.status === "approved" ? 2 : task.status === "submitted" || task.status === "returned" ? 1 : 0;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Volver a tareas
      </button>

      {/* Encabezado enriquecido: contexto + stepper del flujo */}
      <div className="bg-white rounded-xl border border-slate-100 p-6 mb-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h1 className="text-lg font-bold text-slate-800">{task.title}</h1>
          <div className="flex items-center gap-1.5 shrink-0">
            {latestSubmission && (
              <span className="text-[11px] font-medium text-sky-700 bg-sky-50 border border-sky-100 rounded-full px-2 py-0.5">
                Entrega v{latestSubmission.version}
              </span>
            )}
            <Badge status={task.status} />
            {overdue && <Badge status="overdue" />}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 mb-5">
          {project && (
            <button
              onClick={() => navigate(`/app/projects/${project.id}`)}
              className="flex items-center gap-1.5 text-sky-600 hover:text-sky-700 hover:underline font-medium"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
              {project.name}
            </button>
          )}
          <span className="flex items-center gap-1.5">
            <Avatar userId={task.assignee} size="xs" />
            {access.userName(task.assignee)}
          </span>
          <Badge status={task.priority} size="sm" />
          <span className="text-slate-400">{task.startDate} → {task.dueDate}</span>
        </div>

        {/* Stepper: Asignada → Pendiente de confirmación → Aprobada */}
        <div className="flex items-center flex-wrap gap-y-2 mb-5">
          {["Asignada", "Pendiente de confirmación", "Aprobada"].map((label, i) => {
            const isDone = i < flowIndex;
            const isCurrent = i === flowIndex;
            const isReturned = isCurrent && task.status === "returned";
            return (
              <Fragment key={label}>
                {i > 0 && (
                  <div className={`h-px w-8 sm:w-12 mx-2 ${i <= flowIndex ? "bg-sky-400" : "bg-slate-200"}`} />
                )}
                <div className="flex items-center gap-1.5">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      isDone
                        ? "bg-sky-500 text-white"
                        : isReturned
                          ? "bg-amber-500 text-white ring-4 ring-amber-100"
                          : isCurrent
                            ? "bg-sky-600 text-white ring-4 ring-sky-100"
                            : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {isDone ? "✓" : i + 1}
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      isReturned
                        ? "text-amber-700"
                        : isDone || isCurrent
                          ? "text-slate-700"
                          : "text-slate-400"
                    }`}
                  >
                    {isReturned ? "Devuelta para corrección" : label}
                  </span>
                </div>
              </Fragment>
            );
          })}
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">{task.description}</p>
      </div>

      {/* Devuelta → observaciones destacadas para la corrección */}
      {task.status === "returned" && lastReturn && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-5">
          <p className="text-xs font-semibold text-amber-800 uppercase tracking-wide mb-2">
            ↩ Devuelta para corrección — observaciones
          </p>
          <p className="text-sm text-amber-900 leading-relaxed">
            {lastReturn.text || "Revisa las observaciones del responsable en la conversación."}
          </p>
          <p className="text-[11px] text-amber-700 mt-2">
            Corrige el trabajo y vuelve a entregar para revisión.
          </p>
        </div>
      )}

      {/* Revisor → panel de acción prominente, justo bajo el encabezado */}
      {showActions && canReview && (
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl p-5 mb-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">
                Revisión del trabajo entregado
              </p>
              <p className="text-sm text-emerald-900/80 mt-1">
                Revisa los archivos de {access.userName(task.assignee) || "el asignado"} y aprueba o devuelve con observaciones.
              </p>
            </div>
            {!returnMode && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setReturnMode(true)}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-white text-amber-700 border border-amber-300 hover:bg-amber-50 transition-colors"
                >
                  ↩ Devolver
                </button>
                <button
                  onClick={approve}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                >
                  ✓ Aprobar
                </button>
              </div>
            )}
          </div>

          {returnMode && (
            <div className="mt-4 p-4 bg-white/70 border border-amber-200 rounded-xl space-y-2">
              <label className="block text-xs font-medium text-amber-800">
                Observaciones para la corrección (opcional)
              </label>
              <textarea
                rows={3}
                value={returnNote}
                onChange={(e) => setReturnNote(e.target.value)}
                placeholder="Indica qué debe corregir o completar el asignado..."
                className="w-full px-3 py-2 text-sm border border-amber-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-400/40"
              />
              <div className="flex gap-2">
                <button
                  onClick={confirmReturn}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-600 text-white hover:bg-amber-700 transition-colors"
                >
                  Confirmar devolución
                </button>
                <button
                  onClick={() => { setReturnMode(false); setReturnNote(""); }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Aprobada → nota compacta con salto al informe */}
      {task.status === "approved" && (
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-5 py-3.5 mb-5 flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-sm font-bold shrink-0">
            ✓
          </span>
          <div>
            <p className="text-sm font-medium text-emerald-800">
              Tarea aprobada y cerrada{task.updatedAt ? ` el ${task.updatedAt}` : ""}.
            </p>
            {linkedReport && (
              <p className="text-xs text-emerald-700/80 mt-0.5">
                El informe formal v{linkedReport.version} quedó registrado en la página de Informes.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">

          {/* Entrega del trabajo: archivos adjuntos + botón de entrega */}
          <div className="bg-white rounded-xl border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-700 text-sm">
                {isAssignee ? "Adjuntar trabajo" : `Trabajo de ${access.userName(task.assignee)}`}
              </h3>
              {!workEditable && (task.attachments?.length ?? 0) > 0 && (
                <span className="text-[11px] text-slate-400">
                  Entregado{task.updatedAt ? ` (${task.updatedAt})` : ""}
                </span>
              )}
            </div>

            {workEditable && (
              <label className="flex flex-col items-center justify-center gap-2 w-full py-8 border-2 border-dashed border-slate-200 rounded-xl text-center cursor-pointer hover:border-sky-300 hover:bg-sky-50/30 transition-colors mb-4">
                <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.172 4l-8.486 8.486a4 4 0 105.656 5.656l8.486-8.486a6 6 0 10-8.486-8.486L5.343 9.514" />
                </svg>
                <span className="text-sm font-medium text-slate-600">Adjuntar archivo</span>
                <span className="text-[11px] text-slate-400">
                  Sube tu documento de trabajo aquí (PDF, Word, Excel, imágenes…)
                </span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) attachFile(file);
                    e.target.value = "";
                  }}
                />
              </label>
            )}

            {(task.attachments?.length ?? 0) > 0 && (workEditable || submissions.length === 0) && (
              <ul className="space-y-1.5 mb-4">
                {task.attachments.map((a) => (
                  <li key={a.id} className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                    <span className="text-[10px] font-bold text-sky-600 bg-sky-50 rounded px-1.5 py-0.5 shrink-0">{a.type}</span>
                    <span className="truncate flex-1">{a.name}</span>
                    <span className="text-[11px] text-slate-400 shrink-0">{a.size}</span>
                    {workEditable && (
                      <button
                        onClick={() => dropAttachment(a.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors shrink-0"
                        title="Quitar archivo"
                      >
                        ✕
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {workEditable && (task.attachments?.length ?? 0) === 0 && (
              <p className="text-xs text-slate-400 mb-4 text-center">
                {isAssignee
                  ? "Aún no has adjuntado ningún archivo. Sube tu documento y entrega cuando estés listo."
                  : "El asignado aún no adjunta archivos."}
              </p>
            )}

            {workEditable && canSubmit && (
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <p className="text-[11px] text-slate-400">
                  {submissions.length > 0
                    ? "Al entregar, se registrará una nueva versión de tu trabajo."
                    : "Al entregar, el responsable será notificado para revisar y aprobar o devolver."}
                </p>
                <button
                  onClick={submitWork}
                  disabled={(task.attachments?.length ?? 0) === 0}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
                >
                  Entregar trabajo
                </button>
              </div>
            )}

            {submissions.length > 0 && (
              <div className={`${workEditable || (task.attachments?.length ?? 0) > 0 ? "mt-5 pt-5 border-t border-slate-100" : ""}`}>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Historial de entregas ({submissions.length})
                </h3>
                <div>
                  {[...submissions].reverse().map((s, i, arr) => {
                    const isLatest = s.version === latestSubmission?.version;
                    const chip =
                      isLatest && task.status === "submitted"
                        ? { text: "En revisión", cls: "bg-sky-50 text-sky-700 border-sky-100" }
                        : isLatest && task.status === "approved"
                          ? { text: "Aprobada", cls: "bg-emerald-50 text-emerald-700 border-emerald-100" }
                          : isLatest && task.status === "returned"
                            ? { text: "Devuelta", cls: "bg-amber-50 text-amber-700 border-amber-100" }
                            : null;
                    return (
                      <div key={s.id} className="relative pb-5 last:pb-0">
                        {i < arr.length - 1 && (
                          <div className="absolute left-[13px] top-8 bottom-0 w-px bg-slate-200" />
                        )}
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 z-10 ring-4 ring-white ${
                              isLatest ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            v{s.version}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-slate-700">Entrega v{s.version}</span>
                              {chip && (
                                <span className={`text-[10px] font-medium border rounded-full px-2 py-0.5 ${chip.cls}`}>
                                  {chip.text}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {s.date} · {access.userName(s.submittedBy) || s.submittedBy}
                            </p>
                            {s.attachments.length > 0 ? (
                              <ul className="mt-1.5 space-y-1">
                                {s.attachments.map((a) => (
                                  <li key={a.id} className="flex items-center gap-2 text-sm text-slate-600">
                                    <span className="text-[10px] font-bold text-sky-600 bg-sky-50 rounded px-1.5 py-0.5 shrink-0">{a.type}</span>
                                    <span className="truncate">{a.name}</span>
                                    <span className="text-[11px] text-slate-400 shrink-0">{a.size}</span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-xs text-slate-400 mt-1">Sin archivos en esta entrega.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Conversación (hilo de comentarios) */}
          <div className="bg-white rounded-xl border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-700 text-sm">Conversación</h3>
              <span className="text-xs text-slate-400">{task.comments.length} comentario{task.comments.length === 1 ? "" : "s"}</span>
            </div>

            {task.comments.length === 0 && (
              <p className="text-xs text-slate-400 mb-4">Sin comentarios aún. Escribe el primero.</p>
            )}

            <div className="space-y-4 mb-4">
              {task.comments.map((c) => (
                <div key={c.id} className="flex items-start gap-3">
                  <Avatar userId={c.userId} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <p className="text-sm font-medium text-slate-700">{access.userName(c.userId) || c.userId}</p>
                      <p className="text-[11px] text-slate-400">{access.roleOfUser(c.userId)?.name ?? ""}</p>
                      <p className="text-[11px] text-slate-300 ml-auto shrink-0">{c.date}</p>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed mt-0.5 break-words">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {canUpdate ? (
              <div className="flex items-start gap-3 pt-4 border-t border-slate-100">
                <Avatar userId={actor ?? ""} size="sm" />
                <div className="flex-1">
                  <textarea
                    rows={2}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Escribe un comentario..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 resize-none"
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      onClick={addComment}
                      disabled={!commentText.trim()}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Comentar
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 pt-3 border-t border-slate-100">
                No tienes permiso para comentar en esta tarea.
              </p>
            )}
          </div>

          {/* Historial real de cambios de la tarea */}
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 mb-4 text-sm">Historial de cambios</h3>
            {history.length === 0 && (
              <p className="text-xs text-slate-400">Sin eventos registrados.</p>
            )}
            <div className="space-y-4">
              {history.map((e) => (
                <div key={e.id} className="flex items-start gap-3">
                  <Avatar userId={e.userId} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-600">
                      <span className="font-medium text-slate-700">{access.userName(e.userId)}</span>
                      {" — "}
                      {eventDescription(e)}
                    </p>
                    {e.text && e.type !== "returned" && (
                      <p className="text-xs text-slate-500 mt-0.5 break-words">"{e.text}"</p>
                    )}
                    <p className="text-[11px] text-slate-400">{e.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 mb-4 text-sm">Detalles</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex gap-2 items-center">
                <dt className="text-slate-400 text-xs w-24 shrink-0">Proyecto</dt>
                <dd className="text-slate-700 text-xs font-medium flex-1">
                  {project ? (
                    <button
                      onClick={() => navigate(`/app/projects/${project.id}`)}
                      className="text-sky-600 hover:underline"
                    >
                      {project.name}
                    </button>
                  ) : "—"}
                </dd>
              </div>
              <div className="flex gap-2 items-center">
                <dt className="text-slate-400 text-xs w-24 shrink-0">Asignado a</dt>
                <dd className="text-slate-700 text-xs font-medium flex-1">
                  <Avatar userId={task.assignee} showName size="xs" />
                </dd>
              </div>
              <div className="flex gap-2 items-center">
                <dt className="text-slate-400 text-xs w-24 shrink-0">Prioridad</dt>
                <dd className="text-slate-700 text-xs font-medium flex-1">
                  <Badge status={task.priority} size="sm" />
                </dd>
              </div>
              <div className="flex gap-2 items-center">
                <dt className="text-slate-400 text-xs w-24 shrink-0">Estado</dt>
                <dd className="text-slate-700 text-xs font-medium flex-1">
                  <div className="flex flex-wrap gap-1">
                    <Badge status={task.status} size="sm" />
                    {overdue && <Badge status="overdue" size="sm" />}
                  </div>
                </dd>
              </div>
              <div className="flex gap-2 items-center">
                <dt className="text-slate-400 text-xs w-24 shrink-0">Fecha inicio</dt>
                <dd className="text-slate-700 text-xs font-medium flex-1">{task.startDate}</dd>
              </div>
              <div className="flex gap-2 items-center">
                <dt className="text-slate-400 text-xs w-24 shrink-0">Fecha límite</dt>
                <dd className="text-slate-700 text-xs font-medium flex-1">{task.dueDate}</dd>
              </div>
            </dl>
          </div>

          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Tiempo restante</p>
            <p className="text-lg font-bold" style={{ color: tp.color }}>{tp.label}</p>
            <TimeBar startDate={task.startDate} endDate={task.dueDate} completed={task.status === "approved"} size="sm" />
          </div>

          {linkedReport && (
            <div className="bg-white rounded-xl border border-slate-100 p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Informe formal</p>
              <p className="text-sm font-medium text-slate-700 mb-2">{linkedReport.title}</p>
              <div className="flex items-center gap-2 mb-3">
                <span className="font-mono text-xs font-semibold text-slate-600">v{linkedReport.version}</span>
                <Badge status={linkedReport.status} size="sm" />
                <Badge status={linkedReport.reviewStatus} size="sm" />
              </div>
              <Button size="sm" variant="secondary" onClick={() => navigate("/app/reports")}>
                Ver informe →
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// WIZARD DE NUEVA TAREA
// ------------------------------------------------------------
function TaskWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const { validate, getFieldError, fieldCls } = useWizardValidation();
  const { state, saveTask } = useData();
  const access = useAccess();

  const manageableProjects = access.projects.filter((p) => access.canManageProject(p.id));
  const defaultProject = manageableProjects[0]?.id || access.projects[0]?.id || "";

  const [form, setForm] = useState({
    title: "",
    description: "",
    project: defaultProject,
    assignee: "",
    priority: "medium" as Task["priority"],
    status: "assigned" as TaskStatus,
    startDate: new Date().toISOString().slice(0, 10),
    dueDate: "",
    comment: "",
  });

  const selectedProjectObj = state.projects.find((p) => p.id === form.project);
  const assignableUsers = state.users.filter(
    (u) => selectedProjectObj && (u.id === selectedProjectObj.manager || selectedProjectObj.members.includes(u.id))
  );

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  function handleFinish() {
    if (
      !validate(
        { ...form, assignee: form.assignee || assignableUsers[0]?.id || "" },
        {
          title: { required: true, label: "Título de la tarea" },
          project: { required: true, label: "Proyecto" },
          assignee: { required: true, label: "Responsable" },
        }
      )
    ) {
      return;
    }
    if (!access.userId) return;

    const chosenAssignee = form.assignee || assignableUsers[0]?.id || access.userId;
    const today = new Date().toISOString().slice(0, 10);
    const firstComment = form.comment.trim();

    saveTask({
      id: newId("t"),
      title: form.title.trim(),
      description: form.description.trim(),
      project: form.project,
      assignee: chosenAssignee,
      priority: form.priority,
      status: form.status,
      startDate: form.startDate || today,
      dueDate: form.dueDate,
      comments: firstComment
        ? [{ id: newId("c"), userId: access.userId, text: firstComment, date: today }]
        : [],
      attachments: [],
      history: [{
        id: newId("h"),
        taskId: "",
        userId: access.userId,
        type: "created",
        to: chosenAssignee,
        text: firstComment || undefined,
        date: today,
      }],
      createdBy: access.userId,
    }, access.userId);
    onClose();
  }

  return (
    <WizardModal
      isOpen
      onClose={onClose}
      title="Nueva tarea"
      steps={[
        { label: "Información básica" },
        { label: "Asignación" },
        { label: "Fechas y prioridad" },
        { label: "Instrucciones" },
      ]}
      currentStep={step}
      onStepChange={setStep}
      onFinish={handleFinish}
      finishLabel="Crear tarea"
    >
      {step === 0 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Título <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Nombre de la tarea"
              className={fieldCls("title")}
            />
            {getFieldError("title") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("title")}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Describe brevemente el alcance y objetivo de esta tarea..."
              className={fieldCls("description")}
            />
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Proyecto <span className="text-red-500">*</span>
            </label>
            <select
              value={form.project}
              onChange={(e) => set("project", e.target.value)}
              className={fieldCls("project")}
            >
              {manageableProjects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            {getFieldError("project") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("project")}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Responsable</label>
            {assignableUsers.length === 0 && (
              <p className="text-xs text-slate-400">El proyecto no cuenta con miembros asignados.</p>
            )}
            <div className="space-y-2 max-h-[220px] overflow-y-auto">
              {assignableUsers.map((u) => {
                const isSelected = (form.assignee || assignableUsers[0]?.id) === u.id;
                return (
                  <label
                    key={u.id}
                    className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border-2 transition-all ${
                      isSelected
                        ? "border-sky-200 bg-sky-50"
                        : "border-slate-100 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="assignee"
                      checked={isSelected}
                      onChange={() => set("assignee", u.id)}
                      className="accent-sky-500"
                    />
                    <div
                      className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center"
                      style={{ background: u.color }}
                    >
                      {u.avatar}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-700">{u.name}</p>
                      <p className="text-xs text-slate-400">{access.roleOfUser(u.id)?.name ?? u.role}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Prioridad</label>
              <div className="space-y-2">
                {[
                  { value: "critical", label: "Crítica", color: "text-red-600 bg-red-50 border-red-200" },
                  { value: "high", label: "Alta", color: "text-orange-600 bg-orange-50 border-orange-200" },
                  { value: "medium", label: "Media", color: "text-sky-600 bg-sky-50 border-sky-200" },
                  { value: "low", label: "Baja", color: "text-slate-600 bg-slate-50 border-slate-200" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => set("priority", opt.value)}
                    className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium border-2 transition-all text-left ${
                      form.priority === opt.value
                        ? `${opt.color} ring-1 ring-current/20`
                        : "border-slate-100 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha de inicio</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => set("startDate", e.target.value)}
                  className={fieldCls("startDate")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha límite</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => set("dueDate", e.target.value)}
                  className={fieldCls("dueDate")}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Primer comentario (instrucciones)
            </label>
            <textarea
              rows={6}
              value={form.comment}
              onChange={(e) => set("comment", e.target.value)}
              placeholder="Instrucciones adicionales o contexto para quien ejecutará la tarea. Se publicará como primer comentario de la conversación..."
              className={fieldCls("comment")}
            />
            <p className="text-[11px] text-slate-400 mt-1.5">
              Podrás continuar la conversación desde el detalle de la tarea; el asignado recibirá una notificación.
            </p>
          </div>
          <div className="p-4 bg-sky-50 rounded-xl border border-sky-100">
            <p className="text-xs font-semibold text-sky-700 uppercase tracking-wide mb-2">Resumen de la tarea</p>
            <div className="space-y-1.5 text-sm">
              <p className="text-slate-700"><span className="text-slate-400">Título:</span> {form.title || "—"}</p>
              <p className="text-slate-700"><span className="text-slate-400">Proyecto:</span> {selectedProjectObj?.name || "—"}</p>
              <p className="text-slate-700"><span className="text-slate-400">Responsable:</span> {access.userName(form.assignee || assignableUsers[0]?.id || "") || "—"}</p>
              <p className="text-slate-700"><span className="text-slate-400">Estado inicial:</span> {STATUS_LABELS[form.status]}</p>
            </div>
          </div>
        </div>
      )}
    </WizardModal>
  );
}
