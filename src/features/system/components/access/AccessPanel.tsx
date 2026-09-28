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
    <div className="bg-white rounded-xl border border-slate-100 p-5">
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          <h3 className="font-semibold text-slate-700 text-sm">Acceso específico</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {canGrant
              ? "Concede o revoca el acceso a este recurso para usuarios que no participan en él."
              : "Accesos concedidos sobre este recurso."}
          </p>
        </div>
        <Badge status={active.length > 0 ? "access_active" : "access_revoked"} size="sm" />
      </div>

      {canGrant && (
        <form onSubmit={handleGrant} className="mt-4 space-y-3">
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
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400"
            >
              <option value="">Selecciona un usuario...</option>
              {candidates.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — {access.roleOfUser(u.id)?.name ?? u.role}
                </option>
              ))}
            </select>
            {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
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
              placeholder="Ej: necesita revisar el acta para la reunión"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400"
            />
          </div>
          <Button type="submit" size="sm">Conceder acceso</Button>
        </form>
      )}

      <div className="mt-4 space-y-2">
        {grants.length === 0 && (
          <p className="text-xs text-slate-400">No hay accesos concedidos para este recurso.</p>
        )}
        {grants.map((g) => {
          const u = state.users.find((x) => x.id === g.userId);
          return (
            <div
              key={g.id}
              className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50"
            >
              <Avatar userId={g.userId} size="sm" showName />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-400 truncate">
                  {access.roleOfUser(g.userId)?.name ?? u?.role ?? ""}
                  {g.reason ? ` · ${g.reason}` : ""}
                </p>
                <p className="text-[11px] text-slate-400">
                  Concedido por {access.userName(g.grantedBy)}
                </p>
              </div>
              <Badge status={g.status === "active" ? "access_active" : "access_revoked"} size="sm" />
              {canGrant && g.status === "active" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRevoke(g.id, g.userId)}
                >
                  Revocar
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
