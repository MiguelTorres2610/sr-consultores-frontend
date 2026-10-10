import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Badge from "@/features/system/components/ui/Badge";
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

/**
 * Panel de Archivo: elabora y registra bitácoras, actas y ayudas de memoria
 * con la información de los ingenieros. Ve todos los proyectos (lectura),
 * pero no gestiona proyectos ni tareas.
 */
export default function DashboardArchivo() {
  const navigate = useNavigate();
  const access = useAccess();
  const { state } = useData();

  const pendingLogs = access.logs.filter((l) => l.status !== "signed");
  const recentMinutes = [...access.minutes].sort((a, b) => (a.date < b.date ? 1 : -1));
  const recentDocs = [...access.documents].sort((a, b) => (a.date < b.date ? 1 : -1));
  const activeProjects = access.projects.filter((p) => p.status !== "completed");

  const kpis = [
    { label: "Proyectos (lectura)", value: access.projects.length, icon: "📁", bg: "bg-sky-50" },
    { label: "Bitácoras registradas", value: access.logs.length, icon: "📖", bg: "bg-indigo-50" },
    { label: "Bitácoras sin firmar", value: pendingLogs.length, icon: "✍️", bg: "bg-amber-50" },
    { label: "Actas", value: access.minutes.length, icon: "📋", bg: "bg-emerald-50" },
    { label: "Documentos", value: access.documents.length, icon: "🗂", bg: "bg-violet-50" },
    { label: "Reuniones visibles", value: access.meetings.length, icon: "👥", bg: "bg-rose-50" },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Inicio — Archivo</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Elabora bitácoras, actas y ayudas de memoria con la información de los ingenieros.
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
        {/* Bitácoras pendientes de gestionar */}
        <FadeUp i={1} className="lg:col-span-2 bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Bitácoras</h2>
            <button onClick={() => navigate("/app/logs")} className="text-xs text-sky-500 hover:underline">Ver todas</button>
          </div>
          <div className="divide-y divide-slate-50">
            {access.logs.slice(0, 6).map((log) => (
              <div key={log.id} className="px-5 py-3.5 hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => navigate("/app/logs")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">
                      {log.reportNumber ? `${log.reportNumber} — ` : ""}{log.content}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {access.projectName(log.project)} · {log.date} · {access.userName(log.user)}
                    </p>
                  </div>
                  <Badge status={log.status} size="sm" />
                </div>
              </div>
            ))}
            {access.logs.length === 0 && (
              <p className="px-5 py-6 text-sm text-slate-400 text-center">No hay bitácoras visibles.</p>
            )}
          </div>
        </FadeUp>

        {/* Accesos rápidos */}
        <FadeUp i={2} className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Accesos rápidos</h2>
          </div>
          <div className="p-4 space-y-2">
            {[
              { label: "Registrar bitácora", path: "/app/logs", perm: "LOG_CREATE" as const },
              { label: "Crear acta", path: "/app/minutes", perm: "MINUTE_CREATE" as const },
              { label: "Gestionar documentos", path: "/app/files", perm: "DOC_MANAGE" as const },
              { label: "Ver reuniones", path: "/app/meetings", perm: "MEETING_VIEW" as const },
              { label: "Ver proyectos", path: "/app/projects", perm: "PROJECT_VIEW" as const },
            ].filter((a) => access.hasPermission(a.perm)).map((a) => (
              <button
                key={a.path + a.label}
                onClick={() => navigate(a.path)}
                className="w-full text-left px-3 py-2.5 text-sm text-slate-600 rounded-lg bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-colors"
              >
                {a.label}
              </button>
            ))}
          </div>
        </FadeUp>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Actas recientes */}
        <FadeUp i={3} className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Actas recientes</h2>
            <button onClick={() => navigate("/app/minutes")} className="text-xs text-sky-500 hover:underline">Ver actas</button>
          </div>
          <div className="divide-y divide-slate-50">
            {recentMinutes.slice(0, 5).map((m) => (
              <div key={m.id} className="px-5 py-3.5">
                <p className="text-sm font-medium text-slate-700 truncate">{m.description}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {access.projectName(m.project)} · {m.date} · {access.userName(m.responsible)}
                </p>
              </div>
            ))}
            {recentMinutes.length === 0 && (
              <p className="px-5 py-6 text-sm text-slate-400 text-center">No hay actas visibles.</p>
            )}
          </div>
        </FadeUp>

        {/* Documentos recientes */}
        <FadeUp i={4} className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Documentos recientes</h2>
            <button onClick={() => navigate("/app/files")} className="text-xs text-sky-500 hover:underline">Ver documentos</button>
          </div>
          <div className="divide-y divide-slate-50">
            {recentDocs.slice(0, 5).map((d) => (
              <div key={d.id} className="px-5 py-3.5 flex items-center gap-3">
                <span className="text-[10px] font-bold text-sky-600 bg-sky-50 rounded px-1.5 py-0.5 shrink-0">{d.type}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-700 truncate">{d.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {access.projectName(d.project)} · {d.date}
                  </p>
                </div>
                <Badge status={d.status} size="sm" />
              </div>
            ))}
            {recentDocs.length === 0 && (
              <p className="px-5 py-6 text-sm text-slate-400 text-center">No hay documentos visibles.</p>
            )}
          </div>
        </FadeUp>
      </div>

      {/* Proyectos activos (solo lectura) */}
      <FadeUp i={5} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-800">Proyectos (solo lectura)</h2>
          <button onClick={() => navigate("/app/projects")} className="text-xs text-sky-500 hover:underline">Ver todos</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {activeProjects.map((p) => (
            <div key={p.id} className="border border-slate-100 rounded-xl p-4 cursor-pointer hover:bg-slate-50/50 transition-colors" onClick={() => navigate("/app/projects/" + p.id)}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
                  <p className="text-sm font-medium text-slate-700 truncate">{p.name}</p>
                </div>
                <Badge status={p.status} size="sm" />
              </div>
              <p className="text-xs text-slate-400 mt-1 line-clamp-2">{p.description}</p>
            </div>
          ))}
          {activeProjects.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-4 col-span-full">Sin proyectos activos.</p>
          )}
        </div>
      </FadeUp>
    </div>
  );
}
