import { useNavigate } from "react-router-dom";
import { useData } from "@/features/system/context/DataContext";
import { useAuth } from "@/features/system/context/AuthContext";
import { permissionLabel } from "@/features/system/security/permissions";
import type { PermissionKey } from "@/features/system/data/types";

/**
 * Estado mostrado cuando el usuario intenta acceder a algo que no le corresponde.
 * Explica la regla en lugar de mostrar un error técnico (DEMO).
 */
export default function RestrictedNotice({
  title = "No tienes acceso a esta sección",
  permission,
  message,
}: {
  title?: string;
  permission?: PermissionKey;
  message?: string;
}) {
  const navigate = useNavigate();
  const { state } = useData();
  const { role } = useAuth();

  const allowedRoles = permission
    ? state.roles.filter((r) => r.perms?.[permission]).map((r) => r.name)
    : [];

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-slate-800 mb-2">{title}</h2>
        <p className="text-sm text-slate-500 leading-relaxed mb-4">
          {message ?? "Tu rol actual no incluye los permisos necesarios para ver este contenido."}
        </p>
        <div className="inline-flex flex-col items-center gap-1.5 text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-lg px-4 py-3">
          <span>
            Tu rol: <b className="text-slate-700">{role?.name ?? "—"}</b>
          </span>
          {permission && <span>Permiso requerido: <b className="text-slate-700">{permissionLabel(permission)}</b></span>}
          {allowedRoles.length > 0 && (
            <span>
              Corresponde a: <b className="text-slate-700">{allowedRoles.join(", ")}</b>
            </span>
          )}
        </div>
        <div className="mt-6">
          <button
            onClick={() => navigate("/app")}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-sky-500 text-white hover:bg-sky-600 transition-colors"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    </div>
  );
}
