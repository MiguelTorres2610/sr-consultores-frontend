import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import Badge from "@/features/system/components/ui/Badge";
import Button from "@/features/system/components/ui/Button";
import Modal from "@/features/system/components/ui/Modal";
import WizardModal from "@/features/system/components/ui/WizardModal";
import ProgressBar from "@/features/system/components/ui/ProgressBar";
import TimeBar, { calcTimeProgress } from "@/features/system/components/ui/TimeBar";
import Avatar from "@/features/system/components/ui/Avatar";
import { projects, users } from "@/features/system/data/mockData";
import {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  restoreTask,
  type Task,
} from "@/features/system/services/tasks";
import { useWizardValidation } from "@/features/system/components/ui/useWizardValidation";

const thCls = "px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider";
const tdCls = "px-4 py-3 text-sm text-slate-700";
const inputCls = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400";

const ALL_STATUSES = ["assigned", "active_task", "in_progress", "review", "finished", "overdue"];
const STATUS_LABELS: Record<string, string> = {
  assigned: "Asignada", active_task: "Activa", in_progress: "En progreso",
  review: "En revisión", finished: "Finalizada", overdue: "Atrasada"
};
const STATUS_COLORS: Record<string, string> = {
  assigned: "#94A3B8", active_task: "#6366F1", in_progress: "#0EA5E9",
  review: "#8B5CF6", finished: "#16A34A", overdue: "#DC2626"
};

// Mapeo API (español) → UI (inglés)
const STATUS_API_TO_UI: Record<string, string> = {
  asignada: "assigned",
  activa: "active_task",
  en_progreso: "in_progress",
  en_revision: "review",
  finalizada: "finished",
};
const STATUS_UI_TO_API: Record<string, string> = {
  assigned: "asignada",
  active_task: "activa",
  in_progress: "en_progreso",
  review: "en_revision",
  finished: "finalizada",
};
const PRIORITY_API_TO_UI: Record<string, string> = {
  critica: "critical",
  alta: "high",
  media: "medium",
  baja: "low",
};
const PRIORITY_UI_TO_API: Record<string, string> = {
  critical: "critica",
  high: "alta",
  medium: "media",
  low: "baja",
};

type UITask = Task & {
  progress: number;
  startDate: string;
  dueDate: string;
  comment?: string;
};

function toUITask(t: Task): UITask {
  return {
    ...t,
    progress: 0,
    startDate: "",
    dueDate: t.fechaLimite || "",
    comment: "",
  };
}

export default function Tasks() {
  const { id: taskIdParam } = useParams<{ id: string }>();
  const [view, setView] = useState<"list" | "kanban">("list");
  const [filterProject, setFilterProject] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editTaskId, setEditTaskId] = useState<number | null>(null);
  const [taskId, setTaskId] = useState(taskIdParam || "");
  const [tasks, setTasks] = useState<UITask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Carga de tareas al montar y al cambiar filtros de proyecto/estado (conectado al filtrado de la API)
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const apiFilters: { proyectoId?: number; status?: string } = {};
    if (filterProject !== "all") {
      const pid = Number(filterProject);
      if (!Number.isNaN(pid)) apiFilters.proyectoId = pid;
    }
    if (filterStatus !== "all" && filterStatus !== "overdue") {
      apiFilters.status = STATUS_UI_TO_API[filterStatus] || filterStatus;
    }
    listTasks(apiFilters)
      .then((data) => {
        if (!cancelled) {
          setTasks(data.map(toUITask));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Error cargando tareas");
          setTasks([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [filterProject, filterStatus]);

  // Filtrado adicional por prioridad y overdue (cliente, ya que la API no los expone como filtro directo)
  const filtered = tasks.filter((t) => {
    const mp = filterProject === "all" || String(t.proyectoId) === filterProject;
    const ms = filterStatus === "all"
      || STATUS_API_TO_UI[t.status] === filterStatus
      || (filterStatus === "overdue" && t.status !== "finalizada");
    const mpr = filterPriority === "all" || PRIORITY_API_TO_UI[t.priority] === filterPriority;
    return mp && ms && mpr;
  });

  const activeColumns = ALL_STATUSES.filter((c) => filtered.some((t) => {
    if (c === "overdue") return STATUS_API_TO_UI[t.status] !== "finished";
    return STATUS_API_TO_UI[t.status] === c;
  }));

  // Vista de detalle de tarea
  if (taskId) {
    const task = tasks.find((t) => String(t.id) === taskId);
    if (task) {
      const project = projects.find((p) => String(p.id) === String(task.proyectoId));
      const tp = calcTimeProgress(task.startDate, task.dueDate, task.status === "finalizada");
      return (
        <div className="p-6 max-w-4xl mx-auto">
          <button onClick={() => setTaskId("")} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Tareas
          </button>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              <div className="bg-white rounded-xl border border-slate-100 p-6">
                <div className="flex items-start justify-between mb-4">
                  <h1 className="text-lg font-bold text-slate-800">{task.titulo}</h1>
                  <Badge status={STATUS_API_TO_UI[task.status] || task.status} />
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">{task.descripcion || ""}</p>
                <div className="mb-5">
                  <div className="flex justify-between text-xs text-slate-500 mb-2">
                    <span>Progreso</span><span className="font-bold text-slate-700">{task.progress}%</span>
                  </div>
                  <ProgressBar value={task.progress} />
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Tiempo restante</p>
                  <TimeBar startDate={task.startDate} endDate={task.dueDate} completed={task.status === "finalizada"} />
                  <div className="flex justify-between text-xs text-slate-400 mt-2">
                    <span>Inicio: {task.startDate}</span>
                    <span>Límite: {task.dueDate}</span>
                  </div>
                </div>
                {(task as any).comment && (
                  <div className="mt-5 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                    <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>
                      Comentario para el especialista
                    </p>
                    <p className="text-sm text-amber-800 leading-relaxed">{task.comment}</p>
                  </div>
                )}
              </div>
              <div className="bg-white rounded-xl border border-slate-100 p-5">
                <h3 className="font-semibold text-slate-700 mb-4 text-sm">Acciones</h3>
                <div className="space-y-3">
                  <Button onClick={() => setEditTaskId(task.id)}>Editar tarea</Button>
                  <Button variant="danger" onClick={() => {
                    if (window.confirm("¿Eliminar esta tarea?")) {
                      deleteTask(task.id)
                        .then(() => {
                          setTaskId("");
                          setTasks((prev) => prev.filter((t) => t.id !== task.id));
                        })
                        .catch((err) => setError(err.message));
                    }
                  }}>Eliminar tarea</Button>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-slate-100 p-5">
                <h3 className="font-semibold text-slate-700 mb-4 text-sm">Historial de actividad</h3>
                <div className="space-y-4">
                  {[
                    { text: "Tarea creada y asignada", user: String(task.responsableId || ""), time: task.startDate },
                  ].map((a, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <Avatar userId={a.user} size="sm" />
                      <div>
                        <p className="text-xs text-slate-600">{a.text}</p>
                        <p className="text-xs text-slate-400">{a.time}</p>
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
                  {[
                    ["Proyecto", project?.name || "—"],
                    ["Responsable", task.responsable?.nombre || <Avatar key="av" userId={String(task.responsableId || "")} showName />],
                    ["Prioridad", <Badge key="pr" status={PRIORITY_API_TO_UI[task.priority] || task.priority} size="sm" />],
                    ["Estado", <Badge key="st" status={STATUS_API_TO_UI[task.status] || task.status} size="sm" />],
                    ["Fecha inicio", task.startDate || "—"],
                    ["Fecha límite", task.dueDate || "—"],
                  ].map(([k, v]) => (
                    <div key={k as string} className="flex gap-2 items-center">
                      <dt className="text-slate-400 text-xs w-24 shrink-0">{k}</dt>
                      <dd className="text-slate-700 text-xs font-medium flex-1">{v as any}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="bg-white rounded-xl border border-slate-100 p-5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Tiempo restante</p>
                <p className="text-lg font-bold" style={{ color: tp.color }}>{tp.label}</p>
                <TimeBar startDate={task.startDate} endDate={task.dueDate} completed={task.status === "finalizada"} size="sm" />
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}
      {loading && !tasks.length && (
        <div className="text-slate-500 text-sm py-4">Cargando tareas...</div>
      )}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <select value={filterProject} onChange={(e) => setFilterProject(e.target.value)} className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600">
            <option value="all">Todos los proyectos</option>
            {projects.map((p) => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600">
            <option value="all">Todos los estados</option>
            {ALL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600">
            <option value="all">Todas las prioridades</option>
            {["critical", "high", "medium", "low"].map((p) => <option key={p} value={p}>{p === "critical" ? "Crítica" : p === "high" ? "Alta" : p === "medium" ? "Media" : "Baja"}</option>)}
          </select>
        </div>
        <div className="flex gap-2">
          {(["list", "kanban"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${view === v ? "bg-sky-500 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
              {v === "list" ? "Lista" : "Kanban"}
            </button>
          ))}
          <Button size="sm" onClick={() => setShowModal(true)}>Nueva tarea</Button>
        </div>
      </div>

      {view === "list" ? (
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
          <table className="w-full">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>{["Tarea", "Proyecto", "Responsable", "Prioridad", "Estado", "Tiempo restante", "Progreso"].map((h) => <th key={h} className={thCls}>{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((t, i) => {
                const project = projects.find((p) => String(p.id) === String(t.proyectoId));
                const tp = calcTimeProgress(t.startDate, t.dueDate, t.status === "finalizada");
                return (
                  <motion.tr
                    key={t.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { delay: i * 0.03 } }}
                    onClick={() => setTaskId(String(t.id))}
                    className="hover:bg-slate-50/50 cursor-pointer transition-colors"
                  >
                    <td className={tdCls}><span className="font-medium text-slate-800">{t.titulo}</span></td>
                    <td className={tdCls}><span className="text-slate-400 text-xs">{project?.name}</span></td>
                    <td className={tdCls}><Avatar userId={String(t.responsableId || "")} size="xs" showName /></td>
                    <td className={tdCls}><Badge status={PRIORITY_API_TO_UI[t.priority] || t.priority} size="sm" /></td>
                    <td className={tdCls}><Badge status={STATUS_API_TO_UI[t.status] || t.status} size="sm" /></td>
                    <td className={tdCls}>
                      <div className="min-w-[100px]">
                        <TimeBar startDate={t.startDate} endDate={t.dueDate} completed={t.status === "finalizada"} size="sm" />
                      </div>
                    </td>
                    <td className={`${tdCls} w-24`}><ProgressBar value={t.progress} size="sm" showLabel /></td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {activeColumns.map((col) => {
            const colTasks = filtered.filter((t) => {
              if (col === "overdue") return STATUS_API_TO_UI[t.status] !== "finished";
              return STATUS_API_TO_UI[t.status] === col;
            });
            return (
              <div key={col} className="bg-slate-50 rounded-xl p-3 min-w-[200px]">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[col] }} />
                  <span className="text-xs font-semibold text-slate-600">{STATUS_LABELS[col]}</span>
                  <span className="ml-auto text-xs text-slate-400 bg-white px-1.5 py-0.5 rounded-full border border-slate-200">{colTasks.length}</span>
                </div>
                <div className="space-y-2">
                  {colTasks.map((t) => {
                    const project = projects.find((p) => String(p.id) === String(t.proyectoId));
                    const tp = calcTimeProgress(t.startDate, t.dueDate, t.status === "finalizada");
                    return (
                      <div key={t.id} onClick={() => setTaskId(String(t.id))} className="bg-white rounded-lg border border-slate-100 p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
                        <p className="text-xs font-medium text-slate-700 mb-1">{t.titulo}</p>
                        <p className="text-[10px] text-slate-400 mb-2">{project?.name}</p>
                        <div className="flex items-center justify-between mb-2">
                          <Badge status={PRIORITY_API_TO_UI[t.priority] || t.priority} size="sm" />
                          <Avatar userId={String(t.responsableId || "")} size="xs" />
                        </div>
                        <p className="text-[10px] font-medium mb-1" style={{ color: tp.color }}>{tp.label}</p>
                        <ProgressBar value={t.progress} size="sm" />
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
        <TaskWizard onClose={() => setShowModal(false)} onTaskCreated={(t) => setTasks((prev) => [toUITask(t), ...prev])} />
      )}
      {editTaskId != null && (
        <TaskEditWizard onClose={() => setEditTaskId(null)} taskId={editTaskId} onTaskUpdated={(t) => setTasks((prev) => prev.map((tt) => tt.id === t.id ? toUITask(t) : tt))} />
      )}
    </div>
  );
}

function TaskWizard({ onClose, onTaskCreated }: { onClose: () => void; onTaskCreated?: (t: Task) => void }) {
  const [step, setStep] = useState(0);
  const { validate, getFieldError, fieldCls } = useWizardValidation();
  const [form, setForm] = useState({
    title: "",
    description: "",
    project: projects[0]?.id || "",
    assignee: users[0]?.id || "",
    priority: "medium",
    status: "assigned",
    startDate: "",
    dueDate: "",
    comment: "",
  });

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));
  const [tituloError, setTituloError] = useState<string | null>(null);
  const [fechaInicioError, setFechaInicioError] = useState<string | null>(null);
  const [fechaLimiteError, setFechaLimiteError] = useState<string | null>(null);
  const [proyectoIdError, setProyectoIdError] = useState<string | null>(null);
  const [responsableIdError, setResponsableIdError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const validarFormulario = (): boolean => {
    let valido = true;
    setFormError(null);

    if (!form.title.trim()) {
      setTituloError("El título es obligatorio");
      setFormError("El título es obligatorio");
      valido = false;
    } else {
      setTituloError(null);
    }

    if (!form.project) {
      setProyectoIdError("El proyecto es obligatorio");
      setFormError("El proyecto es obligatorio");
      valido = false;
    } else {
      setProyectoIdError(null);
    }

    if (!form.assignee) {
      setResponsableIdError("El responsable es obligatorio");
      setFormError("El responsable es obligatorio");
      valido = false;
    } else {
      setResponsableIdError(null);
    }

    if (!form.startDate) {
      setFechaInicioError("La fecha de inicio es obligatoria");
      setFormError("La fecha de inicio es obligatoria");
      valido = false;
    } else {
      setFechaInicioError(null);
    }

    if (!form.dueDate) {
      setFechaLimiteError("La fecha de fin es obligatoria");
      setFormError("La fecha de fin es obligatoria");
      valido = false;
    } else {
      setFechaLimiteError(null);
    }

    if (form.startDate && form.dueDate && form.dueDate < form.startDate) {
      setFechaLimiteError("La fecha de fin no puede ser anterior a la fecha de inicio");
      setFormError("La fecha de fin no puede ser anterior a la fecha de inicio");
      valido = false;
    }

    return valido;
  };

  async function handleFinish() {
    if (!validarFormulario()) return;
    try {
      const created = await createTask({
        titulo: form.title,
        descripcion: form.description || undefined,
        fechaLimite: form.dueDate || undefined,
        proyectoId: Number(form.project),
        responsableId: form.assignee ? Number(form.assignee) : undefined,
        priority: PRIORITY_UI_TO_API[form.priority] as Task["priority"],
        status: STATUS_UI_TO_API[form.status] as Task["status"],
      });
      onTaskCreated?.(created);
      onClose();
    } catch (err) {
      alert("Error al crear la tarea: " + (err as Error).message);
    }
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
        { label: "Comentario" },
      ]}
      currentStep={step}
      onStepChange={setStep}
      onFinish={handleFinish}
      finishLabel="Crear tarea"
    >
      {formError && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 101-1v-3a1 1 0 00-1-1H9z" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-700">{formError}</p>
            </div>
          </div>
        </div>
      )}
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
            {tituloError && <span className="text-red-500 text-xs mt-1 block">{tituloError}</span>}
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
              {projects.map((p) => (
                <option key={p.id} value={String(p.id)}>{p.name}</option>
              ))}
            </select>
            {getFieldError("project") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("project")}</p>
            )}
            {proyectoIdError && <span className="text-red-500 text-xs mt-1 block">{proyectoIdError}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Responsable <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {users.map((u) => (
                <label
                  key={u.id}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border-2 transition-all ${form.assignee === u.id ? "border-sky-200 bg-sky-50" : "border-slate-100 hover:bg-slate-50"}`}
                >
                  <input
                    type="radio"
                    name="assignee"
                    checked={form.assignee === u.id}
                    onChange={() => set("assignee", u.id)}
                    className="accent-sky-500"
                  />
                  <div className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center" style={{ background: u.color }}>
                    {u.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700">{u.name}</p>
                    <p className="text-xs text-slate-400">{u.role}</p>
                  </div>
                </label>
              ))}
            </div>
            {responsableIdError && (
              <span className="text-red-500 text-xs mt-1 block">{responsableIdError}</span>
            )}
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
                    className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium border-2 transition-all text-left ${form.priority === opt.value ? `${opt.color} ring-1 ring-current/20` : "border-slate-100 text-slate-500 hover:bg-slate-50"}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Estado inicial</label>
                <select
                  value={form.status}
                  onChange={(e) => set("status", e.target.value)}
                  className={fieldCls("status")}
                >
                  <option value="assigned">Asignada</option>
                  <option value="active_task">Activa</option>
                  <option value="in_progress">En progreso</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Fecha de inicio <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => set("startDate", e.target.value)}
                  className={fieldCls("startDate")}
                />
                {fechaInicioError && (
                  <span className="text-red-500 text-xs">{fechaInicioError}</span>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Fecha límite <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => set("dueDate", e.target.value)}
                  className={fieldCls("dueDate")}
                />
                {fechaLimiteError && (
                  <span className="text-red-500 text-xs">{fechaLimiteError}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Comentario para el especialista</label>
            <textarea
              rows={6}
              value={form.comment}
              onChange={(e) => set("comment", e.target.value)}
              placeholder="Instrucciones adicionales, contexto o comentarios para quien ejecutará la tarea..."
              className={fieldCls("comment")}
            />
          </div>
          <div className="p-4 bg-sky-50 rounded-xl border border-sky-100">
            <p className="text-xs font-semibold text-sky-700 uppercase tracking-wide mb-2">Resumen de la tarea</p>
            <div className="space-y-1.5 text-sm">
              <p className="text-slate-700"><span className="text-slate-400">Título:</span> {form.title || "—"}</p>
              <p className="text-slate-700"><span className="text-slate-400">Proyecto:</span> {projects.find((p) => String(p.id) === form.project)?.name || "—"}</p>
              <p className="text-slate-700"><span className="text-slate-400">Responsable:</span> {users.find((u) => u.id === form.assignee)?.name || "—"}</p>
              <p className="text-slate-700"><span className="text-slate-400">Prioridad:</span> {form.priority === "critical" ? "Crítica" : form.priority === "high" ? "Alta" : form.priority === "medium" ? "Media" : "Baja"}</p>
            </div>
          </div>
        </div>
      )}
    </WizardModal>
  );
}

function TaskEditWizard({ onClose, taskId, onTaskUpdated }: { onClose: () => void; taskId: number; onTaskUpdated?: (t: Task) => void }) {
  const [step, setStep] = useState(0);
  const { validate, getFieldError, fieldCls } = useWizardValidation();
  const [form, setForm] = useState({
    title: "",
    description: "",
    project: "",
    assignee: "",
    priority: "medium",
    status: "assigned",
    dueDate: "",
    comment: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getTask(taskId)
      .then((t) => {
        if (!cancelled) {
          setForm({
            title: t.titulo,
            description: t.descripcion || "",
            project: String(t.proyectoId),
            assignee: t.responsableId ? String(t.responsableId) : "",
            priority: PRIORITY_API_TO_UI[t.priority] || "medium",
            status: STATUS_API_TO_UI[t.status] || "assigned",
            dueDate: t.fechaLimite || "",
            comment: "",
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          alert("Error al cargar la tarea: " + err.message);
          onClose();
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [taskId]);

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));
  const [tituloError, setTituloError] = useState<string | null>(null);
  const [proyectoIdError, setProyectoIdError] = useState<string | null>(null);
  const [responsableIdError, setResponsableIdError] = useState<string | null>(null);

  async function handleFinish() {
    if (!validate(form, {
      title: { required: true, label: "Título de la tarea" },
      project: { required: true, label: "Proyecto" },
    })) return;
    try {
      const updated = await updateTask(taskId, {
        titulo: form.title,
        descripcion: form.description || undefined,
        fechaLimite: form.dueDate || undefined,
        proyectoId: Number(form.project),
        responsableId: form.assignee ? Number(form.assignee) : undefined,
        priority: PRIORITY_UI_TO_API[form.priority] as Task["priority"],
        status: STATUS_UI_TO_API[form.status] as Task["status"],
      });
      onTaskUpdated?.(updated);
      onClose();
    } catch (err) {
      alert("Error al actualizar la tarea: " + (err as Error).message);
    }
  }

  if (loading) return <div className="p-4 text-slate-500 text-sm">Cargando tarea...</div>;

  return (
    <WizardModal
      isOpen
      onClose={onClose}
      title="Editar tarea"
      steps={[
        { label: "Información básica" },
        { label: "Asignación" },
        { label: "Fechas y prioridad" },
      ]}
      currentStep={step}
      onStepChange={setStep}
      onFinish={handleFinish}
      finishLabel="Guardar cambios"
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
            {tituloError && <span className="text-red-500 text-xs mt-1 block">{tituloError}</span>}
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
              {projects.map((p) => (
                <option key={p.id} value={String(p.id)}>{p.name}</option>
              ))}
            </select>
            {getFieldError("project") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("project")}</p>
            )}
            {proyectoIdError && <span className="text-red-500 text-xs mt-1 block">{proyectoIdError}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Responsable <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {users.map((u) => (
                <label
                  key={u.id}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border-2 transition-all ${form.assignee === u.id ? "border-sky-200 bg-sky-50" : "border-slate-100 hover:bg-slate-50"}`}
                >
                  <input
                    type="radio"
                    name="assignee"
                    checked={form.assignee === u.id}
                    onChange={() => set("assignee", u.id)}
                    className="accent-sky-500"
                  />
                  <div className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center" style={{ background: u.color }}>
                    {u.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700">{u.name}</p>
                    <p className="text-xs text-slate-400">{u.role}</p>
                  </div>
                </label>
              ))}
            </div>
            {responsableIdError && (
              <span className="text-red-500 text-xs mt-1 block">{responsableIdError}</span>
            )}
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
                    className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium border-2 transition-all text-left ${form.priority === opt.value ? `${opt.color} ring-1 ring-current/20` : "border-slate-100 text-slate-500 hover:bg-slate-50"}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Estado</label>
                <select
                  value={form.status}
                  onChange={(e) => set("status", e.target.value)}
                  className={fieldCls("status")}
                >
                  <option value="assigned">Asignada</option>
                  <option value="active_task">Activa</option>
                  <option value="in_progress">En progreso</option>
                  <option value="review">En revisión</option>
                  <option value="finished">Finalizada</option>
                </select>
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
    </WizardModal>
  );
}
