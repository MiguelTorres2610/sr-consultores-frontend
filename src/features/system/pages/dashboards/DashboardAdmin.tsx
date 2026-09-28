import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Badge from "@/features/system/components/ui/Badge";
import { useAccess } from "@/features/system/security/useAccess";
import { useData } from "@/features/system/context/DataContext";
import { PERMISSIONS } from "@/features/system/security/permissions";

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

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const { state } = useData();
  const access = useAccess();

  const activeUsers = state.users.filter((u) => u.status === "active").length;
  const totalPerms = PERMISSIONS.length;
  const activeGrants = state.accessGrants.filter((g) => g.status === "active");

  const kpis = [
    { label: "Usuarios", value: state.users.length, sub: `${activeUsers} activos`, icon: "👤", bg: "bg-sky-50" },
    { label: "Roles", value: state.roles.length, sub: "configurables", icon: "🛡", bg: "bg-indigo-50" },
    { label: "Permisos", value: totalPerms, sub: "en el catálogo", icon: "🔑", bg: "bg-amber-50" },
    { label: "Proyectos", value: state.projects.length, sub: "registrados", icon: "📁", bg: "bg-emerald-50" },
  ];

  const quickLinks = [
    { label: "Usuarios", desc: "Alta, edición y cambio de rol", path: "/app/users" },
    { label: "Roles y permisos", desc: "Matriz de permisos del sistema", path: "/app/roles" },
    { label: "Configuración", desc: "Ajustes generales del prototipo", path: "/app/settings" },
    { label: "Proyectos", desc: "Listado general de proyectos", path: "/app/projects" },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Inicio</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Administración de usuarios, roles, permisos y configuración general.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <FadeUp key={kpi.label} i={i} className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
            <div className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center text-lg mb-3`}>
              {kpi.icon}
            </div>
            <p className="text-2xl font-bold text-slate-800">{kpi.value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{kpi.label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{kpi.sub}</p>
          </FadeUp>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <FadeUp i={1} className="lg:col-span-2 bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Accesos recientes</h2>
            <span className="text-xs text-slate-400">{activeGrants.length} activos</span>
          </div>
          <div className="divide-y divide-slate-50">
            {state.accessGrants.length === 0 && (
              <p className="px-5 py-8 text-sm text-slate-400 text-center">
                Todavía no se han concedido accesos especiales.
              </p>
            )}
            {state.accessGrants.map((g) => (
              <div key={g.id} className="px-5 py-3.5 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-sm shrink-0">🔑</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 font-medium truncate">
                    {access.userName(g.userId)} — {access.resourceName(g.resourceType, g.resourceId)}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Otorgado por {access.userName(g.grantedBy)} · {g.date.slice(0, 10)}
                  </p>
                </div>
                <Badge status={g.status === "active" ? "access_active" : "access_revoked"} size="sm" />
              </div>
            ))}
          </div>
        </FadeUp>

        <FadeUp i={2} className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-800">Accesos rápidos</h2>
          </div>
          <div className="p-4 space-y-2">
            {quickLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className="w-full text-left p-3 rounded-lg border border-slate-100 hover:border-sky-200 hover:bg-sky-50/50 transition-colors"
              >
                <p className="text-sm font-medium text-slate-700">{link.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{link.desc}</p>
              </button>
            ))}
          </div>
        </FadeUp>
      </div>

      <FadeUp i={3} className="bg-white rounded-xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
          <h2 className="font-semibold text-slate-800">Resumen de usuarios</h2>
          <button onClick={() => navigate("/app/users")} className="text-xs text-sky-500 hover:underline">Gestionar</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>
                {["Usuario", "Rol", "Proyectos", "Estado"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {state.users.map((u) => {
                const projectCount = state.projects.filter((p) => p.manager === u.id || p.members.includes(u.id)).length;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-700">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold" style={{ background: u.color }}>{u.avatar}</div>
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{access.roleOfUser(u.id)?.name ?? "—"}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">{projectCount}</td>
                    <td className="px-4 py-3"><Badge status={u.status === "active" ? "active" : "paused"} size="sm" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </FadeUp>
    </div>
  );
}
