import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/features/system/context/AuthContext";
import { useAccess } from "@/features/system/security/useAccess";

/**
 * Selector de "Usuario de demostración".
 * SOLO es para presentar el prototipo: no es autenticación real.
 * Al cambiar el usuario cambian menú, dashboard, proyectos, tareas,
 * documentación y notificaciones.
 */
export default function DemoUserSwitcher() {
  const { user, switchUser } = useAuth();
  const access = useAccess();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-dashed border-amber-300 bg-amber-50 hover:bg-amber-100 transition-colors"
        title="Modo demostración: cambia el usuario sin iniciar sesión"
      >
        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">Demo</span>
        <span className="hidden sm:block text-xs font-medium text-slate-700 max-w-[140px] truncate">
          {user.name}
        </span>
        <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-11 w-72 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50"
            >
              <div className="p-3 border-b border-slate-100 bg-slate-50">
                <p className="text-xs font-semibold text-slate-600">Usuario de demostración</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Cambia el usuario para ver cómo varía el acceso. No es un inicio de sesión real.
                </p>
              </div>
              <div className="py-1 max-h-80 overflow-y-auto">
                {access.state.users.map((u) => {
                  const role = access.roleOfUser(u.id);
                  const active = u.id === user.id;
                  return (
                    <button
                      key={u.id}
                      onClick={() => { switchUser(u.id); setOpen(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                        active ? "bg-sky-50" : "hover:bg-slate-50"
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ background: u.color }}
                      >
                        {u.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700 truncate">{u.name}</p>
                        <p className="text-xs text-slate-400 truncate">{role?.name ?? "—"}</p>
                      </div>
                      {active && (
                        <svg className="w-4 h-4 text-sky-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
