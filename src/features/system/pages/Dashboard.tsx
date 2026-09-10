import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import Badge from "@/features/system/components/ui/Badge";
import ProgressBar from "@/features/system/components/ui/ProgressBar";
import Avatar from "@/features/system/components/ui/Avatar";
import { projects, tasks, reports, meetings, activityFeed, users } from "@/features/system/data/mockData";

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

const workloadData = users.slice(0, 4).map((u) => ({
  name: u.name.split(" ")[0],
  Pendiente: tasks.filter((t) => t.assignee === u.id && t.status === "pending").length,
  "En progreso": tasks.filter((t) => t.assignee === u.id && t.status === "in_progress").length,
  Completadas: tasks.filter((t) => t.assignee === u.id && t.status === "completed").length,
}));

const kpis = [
  { label: "Proyectos activos", value: projects.filter((p) => p.status === "active").length, icon: "📁", bg: "bg-sky-50" },
  { label: "Tareas pendientes", value: tasks.filter((t) => t.status === "pending").length, icon: "⏳", bg: "bg-amber-50" },
  { label: "Tareas atrasadas", value: tasks.filter((t) => t.status === "review" || t.priority === "critical").length, icon: "⚠️", bg: "bg-red-50" },
  { label: "Informes en revisión", value: reports.filter((r) => r.status === "review").length, icon: "📋", bg: "bg-violet-50" },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const myTasks = tasks.filter((t) => t.assignee === "u1").slice(0, 4);
  const upcoming = meetings.slice(0, 3);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <FadeUp key={kpi.label} i={i} className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
            <div className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center text-lg mb-3`}>
              {kpi.icon}
            </div>
            <p className="text-2xl font-bold text-slate-800">{kpi.value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{kpi.label}</p>
          </FadeUp>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <FadeUp i={4} className="lg:col-span-2 bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Mis tareas</h2>
            <button onClick={() => navigate("/app/tasks")} className="text-xs text-sky-500 hover:underline">Ver todas</button>
          </div>
          <div className="divide-y divide-slate-50">
            {myTasks.map((task) => {
              const project = projects.find((p) => p.id === task.project);
              return (
                <div key={task.id} className="px-5 py-3.5 hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => navigate("/app/tasks/" + task.id)}>
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{task.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{project?.name}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge status={task.priority} size="sm" />
                      <Badge status={task.status} size="sm" />
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <ProgressBar value={task.progress} size="sm" />
                    <span className="text-xs text-slate-400 shrink-0">{task.dueDate}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </FadeUp>

        <FadeUp i={5} className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Próximas actividades</h2>
            <button onClick={() => navigate("/app/calendar")} className="text-xs text-sky-500 hover:underline">Calendario</button>
          </div>
          <div className="p-4 space-y-3">
            {upcoming.map((evt) => {
              const project = projects.find((p) => p.id === evt.project);
              const isVisit = evt.type === "visit";
              return (
                <div key={evt.id} className="flex gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 ${isVisit ? "bg-amber-100" : "bg-sky-100"}`}>
                    {isVisit ? "🗺" : "👥"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-700 truncate">{evt.topic}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{project?.name}</p>
                    <p className="text-xs text-slate-400">{evt.date} · {evt.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </FadeUp>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FadeUp i={6} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Distribución de carga</h2>
            <button onClick={() => navigate("/app/workload")} className="text-xs text-sky-500 hover:underline">Ver detalle</button>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={workloadData} barSize={8}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #E2E8F0" }} />
              <Bar dataKey="Pendiente" fill="#E2E8F0" radius={[4, 4, 0, 0]} />
              <Bar dataKey="En progreso" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Completadas" fill="#16A34A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </FadeUp>

        <FadeUp i={7} className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Actividad reciente</h2>
          </div>
          <div className="p-4 space-y-3">
            {activityFeed.slice(0, 5).map((act) => (
              <div key={act.id} className="flex items-start gap-3">
                <Avatar userId={act.user} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <span className="font-medium text-slate-700">{users.find((u) => u.id === act.user)?.name.split(" ")[0]}</span>{" "}
                    {act.text}{" "}
                    <span className="font-medium text-slate-700">"{act.target}"</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{act.time}</p>
                </div>
              </div>
            ))}
          </div>
        </FadeUp>
      </div>
    </div>
  );
}
