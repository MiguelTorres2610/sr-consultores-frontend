import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/features/system/context/AuthContext";
import { useData } from "@/features/system/context/DataContext";
import { useAccess } from "@/features/system/security/useAccess";
import DemoUserSwitcher from "@/features/system/components/layout/DemoUserSwitcher";
import type { AppNotification } from "@/features/system/data/types";

const pageNames: Record<string, string> = {
  dashboard: "Inicio",
  projects: "Proyectos",
  "project-detail": "Detalle del Proyecto",
  tasks: "Tareas",
  calendar: "Calendario",
  reports: "Informes",
  logs: "Bitácoras",
  minutes: "Actas",
  emails: "Correos",
  files: "Archivos",
  meetings: "Reuniones",
  fieldvisits: "Visitas de Campo",
  workload: "Carga de Trabajo",
  analytics: "Reportes",
  accesses: "Accesos",
  users: "Usuarios",
  roles: "Roles y Permisos",
  settings: "Configuración",
};

export default function Header() {
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, role, logout } = useAuth();
  const { markNotificationRead, markAllNotificationsRead } = useData();
  const access = useAccess();

  const pathSegment = location.pathname.split("/").filter(Boolean)[1] || "dashboard";
  const pageName = pageNames[pathSegment] || pathSegment;

  const notifications = access.notifications;
  const unread = notifications.filter((n) => !n.read).length;

  function openNotification(n: AppNotification) {
    markNotificationRead(n.id);
    setShowNotifs(false);
    if (n.resourceType === "TASK" && n.resourceId) navigate(`/app/tasks/${n.resourceId}`);
    else if (n.resourceType === "MEETING" && n.resourceId) navigate(`/app/meetings/${n.resourceId}`);
    else if (n.resourceType === "ACTA" && n.resourceId) navigate(`/app/minutes?open=${n.resourceId}`);
    else navigate("/app/minutes");
  }

  function handleLogout() {
    logout();
    navigate("/app");
  }

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center px-6 gap-4 shrink-0 z-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm flex-1 min-w-0">
        <span className="text-slate-400 font-medium">SR Consultores</span>
        <svg className="w-3.5 h-3.5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        <span className="text-slate-700 font-semibold truncate">{pageName}</span>
      </div>

      {/* Search */}
      <div className="relative hidden md:block">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        <input
          type="text"
          placeholder="Buscar en el sistema..."
          className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg w-56 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400 transition-all"
        />
      </div>

      {/* Demo user switcher */}
      <DemoUserSwitcher />

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => { setShowNotifs(!showNotifs); setShowUser(false); }}
          className="relative w-9 h-9 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors"
        >
          <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
              {unread}
            </span>
          )}
        </button>
        <AnimatePresence>
          {showNotifs && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-11 w-80 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">Notificaciones</h3>
                <span
                  onClick={() => user && markAllNotificationsRead(user.id)}
                  className="text-xs text-sky-500 cursor-pointer hover:underline"
                >
                  Marcar todo como leído
                </span>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 && (
                  <p className="px-4 py-6 text-sm text-slate-400 text-center">No tienes notificaciones.</p>
                )}
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => openNotification(n)}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 border-b border-slate-50 cursor-pointer"
                  >
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.read ? "bg-slate-200" : "bg-sky-500"}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 leading-snug font-medium">{n.title}</p>
                      <p className="text-xs text-slate-500 leading-snug mt-0.5">{n.body}</p>
                      <p className="text-xs text-slate-400 mt-1">{formatWhen(n.date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* User menu */}
      <div className="relative">
        <button
          onClick={() => { setShowUser(!showUser); setShowNotifs(false); }}
          className="flex items-center gap-2.5 hover:bg-slate-50 rounded-lg px-2 py-1.5 transition-colors"
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
            style={{ background: user?.color || "#0EA5E9" }}
          >
            {user?.avatar || "U"}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-sm font-medium text-slate-700 leading-tight">{user?.name || "Usuario"}</p>
            <p className="text-xs text-slate-400">{role?.name || "Sin rol"}</p>
          </div>
          <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
        </button>
        <AnimatePresence>
          {showUser && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-12 w-52 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 py-1"
            >
              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                <span>👤</span>
                Mi perfil
              </button>
              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                <span>⚙️</span>
                Configuración
              </button>
              <div className="border-t border-slate-100 my-1" />
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <span>🚪</span>
                Cerrar sesión
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

function formatWhen(iso: string) {
  const d = new Date(iso);
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "Hace un momento";
  if (mins < 60) return `Hace ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Hace ${hours} h`;
  return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" });
}
