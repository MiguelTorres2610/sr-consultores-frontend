import { useState, type FormEvent } from "react";
import Badge from "@/features/system/components/ui/Badge";
import Button from "@/features/system/components/ui/Button";
import Avatar from "@/features/system/components/ui/Avatar";
import { useData } from "@/features/system/context/DataContext";
import { useAccess } from "@/features/system/security/useAccess";
import type { ResourceType } from "@/features/system/data/types";

const RESOURCE_TYPES: { value: ResourceType; label: string }[] = [
  { value: "MEETING", label: "Reunión" },
  { value: "ACTA", label: "Acta" },
  { value: "VISIT", label: "Visita de campo" },
];

const inputCls =
  "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400";
const thCls = "px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider";
const tdCls = "px-4 py-3 text-sm text-slate-700";

/**
 * Página de accesos específicos.
 * Muestra todos los accesos concedidos/revocados y permite gestionarlos.
 * Acceso: permiso ACCESS_GRANT (gerente general o administrador).
 */
export default function Accesses() {
  const { state, grantAccess, revokeAccess, notify } = useData();
  const access = useAccess();
  const [filter, setFilter] = useState<"all" | "active" | "revoked">("all");
  const [form, setForm] = useState({
    resourceType: "MEETING" as ResourceType,
    resourceId: "",
    userId: "",
    reason: "",
  });
  const [message, setMessage] = useState("");

  const canGrant = access.hasPermission("ACCESS_GRANT");

  const resourceOptions = (() => {
    switch (form.resourceType) {
      case "MEETING":
        return state.meetings.map((m) => ({
          id: m.id,
          label: `${m.date} · ${m.topic}`,
          project: m.project,
        }));
      case "ACTA":
        return state.minutes.map((m) => ({
          id: m.id,
          label: `${m.date} · ${m.description.slice(0, 40)}`,
          project: m.project,
        }));
      case "VISIT":
        return state.fieldVisits.map((v) => ({
          id: v.id,
          label: `${v.date} · ${v.location}`,
          project: v.project,
        }));
      default:
        return [];
    }
  })();

  const grants = access.accessGrants.filter((g) =>
    filter === "all" ? true : g.status === filter
  );
  const activeCount = access.accessGrants.filter((g) => g.status === "active").length;
  const revokedCount = access.accessGrants.filter((g) => g.status === "revoked").length;

  function handleGrant(e: FormEvent) {
    e.preventDefault();
    if (!form.resourceId || !form.userId || !access.userId) {
      setMessage("Selecciona el recurso y el usuario.");
      return;
    }
    const typeLabel = RESOURCE_TYPES.find((t) => t.value === form.resourceType)?.label ?? "Recurso";
    const option = resourceOptions.find((o) => o.id === form.resourceId);
    const target = state.users.find((u) => u.id === form.userId);

    grantAccess({
      userId: form.userId,
      resourceType: form.resourceType,
      resourceId: form.resourceId,
      projectId: option?.project,
      grantedBy: access.userId,
      reason: form.reason.trim() || undefined,
      message: `${typeLabel}: ${option?.label ?? ""} — acceso concedido por ${access.userName(access.userId)}`,
    });

    setMessage(`Acceso concedido a ${target?.name ?? ""}. Se le notificó.`);
    setForm((f) => ({ ...f, resourceId: "", userId: "", reason: "" }));
  }

  function handleRevoke(grantId: string, userId: string) {
    revokeAccess(grantId);
    setMessage("Acceso revocado. Se notificó al usuario.");
    if (userId) {
      notify({
        userId,
        title: "Se revocó tu acceso",
        body: "Un acceso específico fue retirado por un gerente.",
        type: "ACCESS",
      });
    }
  }

  if (!canGrant) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-xl border border-slate-100 p-8 text-center text-sm text-slate-500">
          Tu rol no incluye el permiso «Gestionar accesos».
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Accesos específicos</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Concede o revoca el acceso de un usuario a una reunión, acta o visita concreta.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="bg-white border border-slate-100 rounded-xl px-4 py-2 text-center">
            <p className="text-lg font-bold text-green-600">{activeCount}</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Activos</p>
          </div>
          <div className="bg-white border border-slate-100 rounded-xl px-4 py-2 text-center">
            <p className="text-lg font-bold text-red-500">{revokedCount}</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Revocados</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 p-5">
        <h3 className="font-semibold text-slate-700 text-sm mb-4">Conceder acceso</h3>
        <form onSubmit={handleGrant} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Tipo de recurso</label>
            <select
              className={inputCls}
              value={form.resourceType}
              onChange={(e) =>
                setForm({ ...form, resourceType: e.target.value as ResourceType, resourceId: "" })
              }
            >
              {RESOURCE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Recurso</label>
            <select
              className={inputCls}
              value={form.resourceId}
              onChange={(e) => setForm({ ...form, resourceId: e.target.value })}
            >
              <option value="">Selecciona...</option>
              {resourceOptions.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Usuario</label>
            <select
              className={inputCls}
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
            >
              <option value="">Selecciona...</option>
              {state.users
                .filter((u) => u.id !== access.userId && u.status === "active")
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} — {access.roleOfUser(u.id)?.name ?? u.role}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Motivo (opcional)</label>
            <input
              className={inputCls}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Ej: revisión de acuerdos"
            />
          </div>
          <Button type="submit">Conceder</Button>
        </form>
        {message && <p className="text-xs text-sky-600 mt-3">{message}</p>}
      </div>

      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700 text-sm">Historial de accesos</h3>
          <div className="flex gap-2">
            {(["all", "active", "revoked"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                  filter === f
                    ? "bg-sky-500 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {f === "all" ? "Todos" : f === "active" ? "Activos" : "Revocados"}
              </button>
            ))}
          </div>
        </div>
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50">
            <tr>
              {["Usuario", "Recurso", "Proyecto", "Concedido por", "Fecha", "Estado", ""].map((h) => (
                <th key={h} className={thCls}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {grants.map((g) => (
              <tr key={g.id} className="hover:bg-slate-50/50">
                <td className={tdCls}>
                  <div className="flex items-center gap-2">
                    <Avatar userId={g.userId} size="xs" />
                    <div>
                      <p className="font-medium">{access.userName(g.userId)}</p>
                      <p className="text-[11px] text-slate-400">
                        {access.roleOfUser(g.userId)?.name ?? ""}
                      </p>
                    </div>
                  </div>
                </td>
                <td className={tdCls}>
                  <p className="text-xs font-medium text-slate-600">
                    {RESOURCE_TYPES.find((t) => t.value === g.resourceType)?.label ?? g.resourceType}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate max-w-[220px]">
                    {access.resourceName(g.resourceType, g.resourceId)}
                  </p>
                  {g.reason && <p className="text-[11px] text-slate-400 italic">{g.reason}</p>}
                </td>
                <td className={`${tdCls} text-xs text-slate-500`}>
                  {g.projectId ? access.projectName(g.projectId) : "—"}
                </td>
                <td className={`${tdCls} text-xs text-slate-500`}>{access.userName(g.grantedBy)}</td>
                <td className={`${tdCls} text-xs text-slate-400`}>{g.date.slice(0, 10)}</td>
                <td className={tdCls}>
                  <Badge status={g.status === "active" ? "access_active" : "access_revoked"} size="sm" />
                </td>
                <td className={tdCls}>
                  {g.status === "active" && (
                    <Button variant="ghost" size="sm" onClick={() => handleRevoke(g.id, g.userId)}>
                      Revocar
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {grants.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-400">
            No hay accesos registrados con este filtro.
          </div>
        )}
      </div>
    </div>
  );
}
