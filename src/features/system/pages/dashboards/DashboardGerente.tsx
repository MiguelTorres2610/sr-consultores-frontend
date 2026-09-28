import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Badge from "@/features/system/components/ui/Badge";
import ProgressBar from "@/features/system/components/ui/ProgressBar";
import TimeBar, { calcTimeProgress } from "@/features/system/components/ui/TimeBar";
import Avatar from "@/features/system/components/ui/Avatar";
import { useAccess } from "@/features/system/security/useAccess";
import { useData } from "@/features/system/context/DataContext";

function FadeUp({ i, className, children }: { i: number; className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.35 } }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const ACTIVE_STATUSES = ["assigned", "active_task", "in_progress", "review"];

export default function DashboardGerente() {
  const navigate = useNavigate();
  const access = useAccess();
  const { state } = useData();

  const managed = access.projects.filter((p) => p.manager === access.userId);
  const activeTasks = access.tasks.filter((t) => ACTIVE_STATUSES.includes(t.status));
  const overdueTasks = access.tasks.filter((t) => t.status === "overdue");
  const upcomingMeetings = access.meetings.filter((m) => m.type === "meeting");
  const upcomingVisits = access.meetings.filter((m) => m.type === "visit");
  const reportsInReview = state.reports.filter(
    (r) => (r.status === "review" || r.reviewStatus === "pending") && access.canAccessProject(r.project)
  );

  const kpis = [
    { label: "Mis proyectos", value: managed.length, icon: "📁", bg: "bg-sky-50" },
    { label: "Tareas activas", value: activeTasks.length, icon: "✅", bg: "bg-indigo-50" },
    { label: "Tareas atrasadas", value: overdueTasks.length, icon: "⚠️", bg: "bg-red-50" },
    { label: "Próximas reuniones", value: upcomingMeetings.length, icon: "👥", bg: "bg-emerald-50" },
    { label: "Visitas programadas", value: upcomingVisits.length, icon: "🗺", bg: "bg-amber-50" },
    { label: "Informes en revisión", value: reportsInReview.length, icon: "📋", bg: "bg-violet-50" },
  ];

  const myTasks = [...access.tasks]
    .filter((t) => t.status !== "finished")
    .sort((a, b) => (a.dueDate > b.dueDate ? 1 : -1))
    .slice(0, 5);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Inicio</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Gestión de tus proyectos, tareas y actividades.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi, i) => (
          <FadeUp key={kpi.label} i={i} className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
            <div className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center text-lg mb-3`}>
              {kpi.icon}
            </div>
            <p className="text-2xl font-bold text-slate-800">{kpi.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{kpi.label}</p>
          </FadeUp>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mis proyectos */}
        <FadeUp i={1} className="lg:col-span-2 bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Mis proyectos</h2>
            <button onClick={() => navigate("/app/projects")} className="text-xs text-sky-500 hover:underline">Ver todos</button>
          </div>
          <div className="divide-y divide-slate-50">
            {access.projects.map((project) => (
              <div key={project.id} className="px-5 py-3.5 hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => navigate("/app/projects/" + project.id)}>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: project.color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{project.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {project.manager === access.userId ? "Responsable: tú" : `Responsable: ${access.userName(project.manager)}`}
                    </p>
                  </div>
                  <Badge status={project.status} size="sm" />
                </div>
                <div className="mt-2.5 pl-5">
                  <TimeBar startDate={project.startDate} endDate={project.endDate} completed={project.status === "completed"} size="sm" />
                </div>
              </div>
            ))}
            {access.projects.length === 0 && (
              <p className="px-5 py-6 text-sm text-slate-400 text-center">No tienes proyectos asignados.</p>
            )}
          </div>
        </FadeUp>

        {/* Próximas actividades */}
        <FadeUp i={2} className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Próximas actividades</h2>
            <button onClick={() => navigate("/app/meetings")} className="text-xs text-sky-500 hover:underline">Reuniones</button>
          </div>
          <div className="p-4 space-y-3">
            {access.meetings.slice(0, 5).map((evt) => (
              <div key={evt.id} className="flex gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => navigate("/app/meetings/" + evt.id)}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 ${evt.type === "visit" ? "bg-amber-100" : "bg-sky-100"}`}>
                  {evt.type === "visit" ? "🗺" : "👥"}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-700 truncate">{evt.topic}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{access.projectName(evt.project)}</p>
                  <p className="text-xs text-slate-400">{evt.date} · {evt.time}</p>
                </div>
              </div>
            ))}
            {access.meetings.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">Sin reuniones visibles.</p>
            )}
          </div>
        </FadeUp>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tareas */}
        <FadeUp i={3} className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Tareas de mis proyectos</h2>
            <button onClick={() => navigate("/app/tasks")} className="text-xs text-sky-500 hover:underline">Ver todas</button>
          </div>
          <div className="divide-y divide-slate-50">
            {myTasks.map((task) => (
              <div key={task.id} className="px-5 py-3.5 hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => navigate("/app/tasks/" + task.id)}>
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{task.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{access.projectName(task.project)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Avatar userId={task.assignee} size="xs" />
                    <Badge status={task.priority} size="sm" />
                    <Badge status={task.status} size="sm" />
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  <ProgressBar value={task.progress} size="sm" />
                  <span className="text-xs text-slate-400 shrink-0">{task.dueDate}</span>
                </div>
              </div>
            ))}
            {myTasks.length === 0 && (
              <p className="px-5 py-6 text-sm text-slate-400 text-center">Sin tareas pendientes.</p>
            )}
          </div>
        </FadeUp>

        {/* Informes + tiempo */}
        <FadeUp i={4} className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Informes en revisión</h2>
            <button onClick={() => navigate("/app/reports")} className="text-xs text-sky-500 hover:underline">Ver informes</button>
          </div>
          <div className="divide-y divide-slate-50">
            {reportsInReview.map((report) => (
              <div key={report.id} className="px-5 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{report.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {access.projectName(report.project)} · v{report.version} · {report.updatedAt}
                    </p>
                  </div>
                  <Badge status={report.status} size="sm" />
                </div>
              </div>
            ))}
            {reportsInReview.length === 0 && (
              <p className="px-5 py-6 text-sm text-slate-400 text-center">No hay informes en revisión.</p>
            )}
          </div>
        </FadeUp>
      </div>

      <FadeUp i={5} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-800">Resumen de proyectos</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {access.projects.map((p) => {
            const tp = calcTimeProgress(p.startDate, p.endDate, p.status === "completed");
            return (
              <div key={p.id} className="border border-slate-100 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-slate-700 truncate pr-2">{p.name}</p>
                  <span className="text-xs font-bold shrink-0" style={{ color: tp.color }}>{tp.label}</span>
                </div>
                <TimeBar startDate={p.startDate} endDate={p.endDate} completed={p.status === "completed"} size="sm" />
                <div className="flex items-center justify-between mt-3 text-xs text-slate-400">
                  <span>{p.tasksCompleted}/{p.tasks} tareas</span>
                  <span>{p.members.length} participantes</span>
                </div>
              </div>
            );
          })}
        </div>
      </FadeUp>
    </div>
  );
}
