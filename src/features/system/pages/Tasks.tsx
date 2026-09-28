import { useState, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Badge from "@/features/system/components/ui/Badge";
import Button from "@/features/system/components/ui/Button";
import WizardModal from "@/features/system/components/ui/WizardModal";
import ProgressBar from "@/features/system/components/ui/ProgressBar";
import TimeBar, { calcTimeProgress } from "@/features/system/components/ui/TimeBar";
import Avatar from "@/features/system/components/ui/Avatar";
import RestrictedNotice from "@/features/system/components/access/RestrictedNotice";
import { useWizardValidation } from "@/features/system/components/ui/useWizardValidation";
import { useData } from "@/features/system/context/DataContext";
import { useAccess } from "@/features/system/security/useAccess";
import { newId } from "@/features/system/services/repository";
import type { Task, TaskStatus } from "@/features/system/data/types";

const thCls = "px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider";
const tdCls = "px-4 py-3 text-sm text-slate-700";
const inputCls = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400";

const ALL_STATUSES: TaskStatus[] = ["assigned", "active_task", "in_progress", "review", "finished", "overdue"];
const STATUS_LABELS: Record<TaskStatus, string> = {
  assigned: "Asignada",
  active_task: "Activa",
  in_progress: "En progreso",
  review: "En revisión",
  finished: "Finalizada",
  overdue: "Atrasada",
};
const STATUS_COLORS: Record<TaskStatus, string> = {
  assigned: "#94A3B8",
  active_task: "#6366F1",
  in_progress: "#0EA5E9",
  review: "#8B5CF6",
  finished: "#16A34A",
  overdue: "#DC2626",
};

export default function Tasks() {
  const { id: taskIdParam } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, saveTask } = useData();
  const access = useAccess();

  const [view, setView] = useState<"list" | "kanban">("list");
  const [filterProject, setFilterProject] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [taskId, setTaskId] = useState(taskIdParam || "");

  const userTasks = access.tasks;
  const userProjects = access.projects;

  const filtered = userTasks.filter((t) => {
    const mp = filterProject === "all" || t.project === filterProject;
    const ms = filterStatus === "all" || t.status === filterStatus;
    const mpr = filterPriority === "all" || t.priority === filterPriority;
    return mp && ms && mpr;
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

    const project = state.projects.find((p) => p.id === task.project);
    const tp = calcTimeProgress(task.startDate, task.dueDate, task.status === "finished");
    const canUpdate = access.canUpdateTask(task);

    return (
      <div className="p-6 max-w-4xl mx-auto">
        <button
          onClick={() => {
            setTaskId("");
            if (taskIdParam) navigate("/app/tasks");
          }}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Volver a tareas
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-xl border border-slate-100 p-6">
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-lg font-bold text-slate-800">{task.title}</h1>
                <Badge status={task.status} />
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">{task.description}</p>

              {/* Status and Progress Update Controls if user is allowed */}
              {canUpdate && (
                <div className="mb-6 p-4 bg-sky-50/60 border border-sky-100 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-sky-800 uppercase tracking-wide">
                      Actualizar estado y progreso
                    </p>
                    <span className="text-[11px] text-sky-600">
                      {access.roleKey === "ESPECIALISTA" ? "Como asignado a la tarea" : "Como responsable"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Estado</label>
                      <select
                        value={task.status}
                        onChange={(e) => {
                          const newStatus = e.target.value as TaskStatus;
                          const newProg = newStatus === "finished" ? 100 : task.progress;
                          saveTask({ ...task, status: newStatus, progress: newProg });
                        }}
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none"
                      >
                        {ALL_STATUSES.map((s) => (
                          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Progreso: {task.progress}%
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={task.progress}
                        onChange={(e) => {
                          const p = Number(e.target.value);
                          const newStatus = p === 100 ? "finished" : (task.status === "assigned" ? "active_task" : task.status);
                          saveTask({ ...task, progress: p, status: newStatus });
                        }}
                        className="w-full accent-sky-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="mb-5">
                <div className="flex justify-between text-xs text-slate-500 mb-2">
                  <span>Progreso</span>
                  <span className="font-bold text-slate-700">{task.progress}%</span>
                </div>
                <ProgressBar value={task.progress} />
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Tiempo restante</p>
                <TimeBar startDate={task.startDate} endDate={task.dueDate} completed={task.status === "finished"} />
                <div className="flex justify-between text-xs text-slate-400 mt-2">
                  <span>Inicio: {task.startDate}</span>
                  <span>Límite: {task.dueDate}</span>
                </div>
              </div>

              {task.comment && (
                <div className="mt-5 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                  <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                    </svg>
                    Comentario para el especialista
                  </p>
                  <p className="text-sm text-amber-800 leading-relaxed">{task.comment}</p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-slate-100 p-5">
              <h3 className="font-semibold text-slate-700 mb-4 text-sm">Historial de actividad</h3>
              <div className="space-y-4">
                {[
                  { text: "Tarea creada y asignada", user: task.createdBy || project?.manager || "u2", time: task.startDate },
                  { text: `Estado actual: ${STATUS_LABELS[task.status]}`, user: task.assignee, time: "Reciente" },
                  { text: `Progreso al ${task.progress}%`, user: task.assignee, time: "Reciente" },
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
                  <dt className="text-slate-400 text-xs w-24 shrink-0">Responsable</dt>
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
                    <Badge status={task.status} size="sm" />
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
              <TimeBar startDate={task.startDate} endDate={task.dueDate} completed={task.status === "finished"} size="sm" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2">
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
                {["Tarea", "Proyecto", "Responsable", "Prioridad", "Estado", "Tiempo restante", "Progreso"].map((h) => (
                  <th key={h} className={thCls}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((t, i) => {
                const project = state.projects.find((p) => p.id === t.project);
                const tp = calcTimeProgress(t.startDate, t.dueDate, t.status === "finished");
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
                    <td className={tdCls}><Badge status={t.status} size="sm" /></td>
                    <td className={tdCls}>
                      <div className="min-w-[100px]">
                        <TimeBar startDate={t.startDate} endDate={t.dueDate} completed={t.status === "finished"} size="sm" />
                      </div>
                    </td>
                    <td className={`${tdCls} w-24`}><ProgressBar value={t.progress} size="sm" showLabel /></td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-400">
              No se encontraron tareas según los filtros seleccionados.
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
                    const tp = calcTimeProgress(t.startDate, t.dueDate, t.status === "finished");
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
        <TaskWizard onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}

function TaskWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const { validate, getFieldError, fieldCls } = useWizardValidation();
  const { state, saveTask } = useData();
  const access = useAccess();

  // Manageable projects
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

    saveTask({
      id: newId("t"),
      title: form.title.trim(),
      description: form.description.trim(),
      project: form.project,
      assignee: chosenAssignee,
      priority: form.priority,
      status: form.status,
      progress: 0,
      startDate: form.startDate || new Date().toISOString().slice(0, 10),
      dueDate: form.dueDate,
      comment: form.comment.trim(),
      createdBy: access.userId,
    });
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
        { label: "Comentario" },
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
              <p className="text-slate-700"><span className="text-slate-400">Proyecto:</span> {selectedProjectObj?.name || "—"}</p>
              <p className="text-slate-700"><span className="text-slate-400">Responsable:</span> {access.userName(form.assignee || assignableUsers[0]?.id || "") || "—"}</p>
              <p className="text-slate-700"><span className="text-slate-400">Prioridad:</span> {form.priority}</p>
            </div>
          </div>
        </div>
      )}
    </WizardModal>
  );
}
