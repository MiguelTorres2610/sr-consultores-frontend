// Panel de acceso específico a un recurso (reunión, acta, visita, ...).
// Solo el responsable del proyecto (o el administrador) con permiso
// ACCESS_GRANT puede conceder o revocar. El resto solo consulta.
import { useState, type FormEvent } from "react";
import { useData } from "@/features/system/context/DataContext";
import { useAccess } from "@/features/system/security/useAccess";
import Avatar from "@/features/system/components/ui/Avatar";
import Button from "@/features/system/components/ui/Button";
import Badge from "@/features/system/components/ui/Badge";
import type { ResourceType } from "@/features/system/data/types";

export default function AccessPanel({
  resourceType,
  resourceId,
  projectId,
  label,
}: {
  resourceType: ResourceType;
  resourceId: string;
  projectId: string;
  label: string;
}) {
  const { state, grantAccess, revokeAccess, notify } = useData();
  const access = useAccess();
  const [targetId, setTargetId] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [confirmRevoke, setConfirmRevoke] = useState<string | null>(null);

  const grants = state.accessGrants.filter(
    (g) => g.resourceType === resourceType && g.resourceId === resourceId
  );
  const active = grants.filter((g) => g.status === "active");
  const canGrant =
    access.hasPermission("ACCESS_GRANT") && access.canManageProject(projectId);

  const candidates = state.users.filter(
    (u) =>
      u.id !== access.userId &&
      u.status === "active" &&
      !active.some((g) => g.userId === u.id)
  );

  function handleGrant(e: FormEvent) {
    e.preventDefault();
    if (!targetId || !access.userId) {
      setError("Selecciona un usuario para concederle el acceso.");
      return;
    }
    const target = state.users.find((u) => u.id === targetId);
    if (!target) return;
    grantAccess({
      userId: targetId,
      resourceType,
      resourceId,
      projectId,
      grantedBy: access.userId,
      reason: reason.trim() || undefined,
      message: `${label} — acceso concedido por ${access.userName(access.userId)}`,
    });
    setTargetId("");
    setReason("");
    setError("");
  }

  function handleRevoke(grantId: string, userId: string) {
    revokeAccess(grantId);
    setConfirmRevoke(null);
    if (userId) {
      notify({
        userId,
        title: "Se revocó tu acceso",
        body: `${label} — ya no tienes acceso a este recurso.`,
        type: "ACCESS",
        resourceType,
        resourceId,
      });
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
      {/* Header contextual */}
      <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-100 bg-slate-50/60">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-11.546 3.054A4 4 0 1112 12H8" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-slate-700 text-sm">Acceso específico</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {canGrant
                ? "Concede o revoca el acceso a este recurso para usuarios que no participan en él."
                : "Accesos concedidos sobre este recurso."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 bg-white border border-slate-200 rounded-full px-2 py-0.5 font-medium">
            {active.length} activo{active.length === 1 ? "" : "s"}
          </span>
          <Badge status={active.length > 0 ? "access_active" : "access_revoked"} size="sm" />
        </div>
      </div>

      {/* Formulario */}
      {canGrant && (
        <form onSubmit={handleGrant} className="px-5 py-4 border-b border-slate-100 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Conceder acceso a
              </label>
              <select
                value={targetId}
                onChange={(e) => {
                  setTargetId(e.target.value);
                  setError("");
                }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400"
              >
                <option value="">Selecciona un usuario...</option>
                {candidates.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} — {access.roleOfUser(u.id)?.name ?? u.role}
                  </option>
                ))}
              </select>
              {candidates.length === 0 && (
                <p className="text-xs text-slate-400 mt-1">Todos los usuarios ya tienen acceso activo.</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Motivo (opcional)
              </label>
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ej: necesita revisar el acta"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400"
              />
            </div>
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex justify-end">
            <Button type="submit" size="sm">Conceder acceso</Button>
          </div>
        </form>
      )}

      {/* Lista de accesos */}
      <div className="p-4 space-y-2">
        {grants.length === 0 && (
          <p className="text-xs text-slate-400 text-center py-4">
            No hay accesos concedidos para este recurso.
          </p>
        )}
        {grants.map((g) => {
          const u = state.users.find((x) => x.id === g.userId);
          return (
            <div
              key={g.id}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors"
            >
              <Avatar userId={g.userId} size="sm" showName />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-500 truncate">
                  {access.roleOfUser(g.userId)?.name ?? u?.role ?? ""}
                  {g.reason ? ` · ${g.reason}` : ""}
                </p>
                <p className="text-[11px] text-slate-400">
                  Por {access.userName(g.grantedBy)} · {g.date.slice(0, 10)}
                </p>
              </div>
              <Badge status={g.status === "active" ? "access_active" : "access_revoked"} size="sm" />
              {canGrant && g.status === "active" && (
                confirmRevoke === g.id ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleRevoke(g.id, g.userId)}
                      className="px-2.5 py-1 text-[11px] font-medium rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors"
                    >
                      Confirmar
                    </button>
                    <button
                      onClick={() => setConfirmRevoke(null)}
                      className="px-2.5 py-1 text-[11px] font-medium rounded-md text-slate-500 hover:bg-slate-100 transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmRevoke(g.id)}
                  >
                    Revocar
                  </Button>
                )
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
