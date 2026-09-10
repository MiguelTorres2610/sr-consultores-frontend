import { useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import Badge from "@/features/system/components/ui/Badge";
import Button from "@/features/system/components/ui/Button";
import Modal from "@/features/system/components/ui/Modal";
import ProgressBar from "@/features/system/components/ui/ProgressBar";
import TimeBar, { calcTimeProgress } from "@/features/system/components/ui/TimeBar";
import Avatar from "@/features/system/components/ui/Avatar";
import { tasks, projects, users } from "@/features/system/data/mockData";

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

export default function Tasks() {
  const { id: taskIdParam } = useParams<{ id: string }>();
  const [view, setView] = useState<"list" | "kanban">("list");
  const [filterProject, setFilterProject] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [taskId, setTaskId] = useState(taskIdParam || "");

  const filtered = tasks.filter((t) => {
    const mp = filterProject === "all" || t.project === filterProject;
    const ms = filterStatus === "all" || t.status === filterStatus;
    const mpr = filterPriority === "all" || t.priority === filterPriority;
    return mp && ms && mpr;
  });

  const activeColumns = ALL_STATUSES.filter((c) => tasks.some((t) => t.status === c));

  if (taskId) {
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      const project = projects.find((p) => p.id === task.project);
      const tp = calcTimeProgress(task.startDate, task.dueDate, task.status === "finished");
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
                  <h1 className="text-lg font-bold text-slate-800">{task.title}</h1>
                  <Badge status={task.status} />
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">{task.description}</p>
                <div className="mb-5">
                  <div className="flex justify-between text-xs text-slate-500 mb-2">
                    <span>Progreso</span><span className="font-bold text-slate-700">{task.progress}%</span>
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
                {(task as any).comment && (
                  <div className="mt-5 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                    <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>
                      Comentario para el especialista
                    </p>
                    <p className="text-sm text-amber-800 leading-relaxed">{(task as any).comment}</p>
                  </div>
                )}
              </div>
              <div className="bg-white rounded-xl border border-slate-100 p-5">
                <h3 className="font-semibold text-slate-700 mb-4 text-sm">Historial de actividad</h3>
                <div className="space-y-4">
                  {[
                    { text: "Tarea creada y asignada", user: "u1", time: task.startDate },
                    { text: "Estado actualizado: Activa", user: task.assignee, time: task.startDate },
                    { text: "Progreso actualizado al " + task.progress + "%", user: task.assignee, time: "2026-09-06" },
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
                    ["Proyecto", project?.name],
                    ["Responsable", <Avatar key="av" userId={task.assignee} showName />],
                    ["Prioridad", <Badge key="pr" status={task.priority} size="sm" />],
                    ["Estado", <Badge key="st" status={task.status} size="sm" />],
                    ["Fecha inicio", task.startDate],
                    ["Fecha límite", task.dueDate],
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
                <TimeBar startDate={task.startDate} endDate={task.dueDate} completed={task.status === "finished"} size="sm" />
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <select value={filterProject} onChange={(e) => setFilterProject(e.target.value)} className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600">
            <option value="all">Todos los proyectos</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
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
                const project = projects.find((p) => p.id === t.project);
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
                  <span className="ml-auto text-xs text-slate-400 bg-white px-1.5 py-0.5 rounded-full border border-slate-200">{colTasks.length}</span>
                </div>
                <div className="space-y-2">
                  {colTasks.map((t) => {
                    const project = projects.find((p) => p.id === t.project);
                    const tp = calcTimeProgress(t.startDate, t.dueDate, t.status === "finished");
                    return (
                      <div key={t.id} onClick={() => setTaskId(t.id)} className="bg-white rounded-lg border border-slate-100 p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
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

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nueva tarea">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setShowModal(false); }}>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Título</label><input className={inputCls} placeholder="Nombre de la tarea" /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label><textarea rows={2} className={inputCls} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Proyecto</label><select className={inputCls}>{projects.map((p) => <option key={p.id}>{p.name}</option>)}</select></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Responsable</label><select className={inputCls}>{users.map((u) => <option key={u.id}>{u.name}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Prioridad</label>
              <select className={inputCls}>
                <option value="critical">Crítica</option><option value="high">Alta</option><option value="medium">Media</option><option value="low">Baja</option>
              </select>
            </div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Estado inicial</label>
              <select className={inputCls}>
                <option value="assigned">Asignada</option><option value="active_task">Activa</option><option value="in_progress">En progreso</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha de inicio</label><input type="date" className={inputCls} /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha límite</label><input type="date" className={inputCls} /></div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Comentario para el especialista</label>
            <textarea rows={3} className={inputCls} placeholder="Instrucciones adicionales, contexto o comentarios para quien ejecutará la tarea..." />
          </div>
          <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button><Button type="submit">Crear tarea</Button></div>
        </form>
      </Modal>
    </div>
  );
}
