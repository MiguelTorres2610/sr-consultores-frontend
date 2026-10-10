import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Badge from "@/features/system/components/ui/Badge";
import Button from "@/features/system/components/ui/Button";
import Avatar, { AvatarGroup } from "@/features/system/components/ui/Avatar";
import AccessPanel from "@/features/system/components/access/AccessPanel";
import RestrictedNotice from "@/features/system/components/access/RestrictedNotice";
import { useData } from "@/features/system/context/DataContext";
import { useAccess } from "@/features/system/security/useAccess";
import { newId } from "@/features/system/services/repository";

/**
 * Detalle de una reunión.
 * Visibilidad: administrador, responsable del proyecto, participante
 * o acceso específico concedido (reglas centralizadas en accessControl).
 */
export default function MeetingDetail() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, saveMinute } = useData();
  const access = useAccess();
  const [generated, setGenerated] = useState<string | null>(null);

  const meeting = state.meetings.find((m) => m.id === id);

  if (!meeting) {
    return (
      <RestrictedNotice
        title="Reunión no encontrada"
        message="La reunión que buscas no existe o fue eliminada."
      />
    );
  }

  if (!access.canAccessResource("MEETING", meeting.id)) {
    return (
      <RestrictedNotice
        title="No tienes acceso a esta reunión"
        message="No participas en esta reunión ni cuentas con un acceso concedido. El responsable del proyecto puede concederte acceso."
      />
    );
  }

  const project = state.projects.find((p) => p.id === meeting.project);
  const linkedMinutes = state.minutes.filter((m) => m.meetingId === meeting.id);
  // Generar acta: requiere el permiso MINUTE_CREATE (Gerencia, Gerencia adm.
  // o Archivo); no es necesario ser responsable del proyecto.
  const canCreateMinute =
    access.hasPermission("MINUTE_CREATE");

  function generateMinute() {
    if (!access.userId || !meeting) return;
    const minute = {
      id: newId("mi"),
      project: meeting.project,
      date: meeting.date,
      responsible: access.userId,
      description: `Acta de la reunión «${meeting.topic}».\n\nParticipantes: ${meeting.participants
        .map((pid) => access.userName(pid))
        .join(", ")}.\n\nAcuerdos pendientes de registro.`,
      meetingId: meeting.id,
    };
    saveMinute(minute);
    setGenerated(minute.id);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white border-b border-slate-200 px-6 pt-5 pb-5">
        <button
          onClick={() => navigate("/app/meetings")}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-4 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Reuniones
        </button>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="inline-flex items-center rounded-full text-[10px] px-1.5 py-0.5 font-medium bg-sky-50 text-sky-700 ring-1 ring-sky-200">
                {meeting.type === "visit" ? "Visita" : "Reunión"}
              </span>
              <Badge status={project?.status ?? "active"} size="sm" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 mb-1">{meeting.topic}</h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span>Fecha: <b className="text-slate-700">{meeting.date}</b></span>
              <span>Hora: <b className="text-slate-700">{meeting.time || "—"}</b></span>
              <span>Lugar: <b className="text-slate-700">{meeting.location || "—"}</b></span>
              {project && (
                <button
                  onClick={() => navigate(`/app/projects/${project.id}`)}
                  className="text-sky-500 hover:underline"
                >
                  Proyecto: {project.name}
                </button>
              )}
            </div>
          </div>
          {canCreateMinute && linkedMinutes.length === 0 && (
            <Button size="sm" onClick={generateMinute}>
              Generar acta
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-700 text-sm">Participantes</h3>
              <span className="text-xs text-slate-400">{meeting.participants.length} personas</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {meeting.participants.map((pid) => (
                <div
                  key={pid}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
                    pid === access.userId
                      ? "border-sky-200 bg-sky-50"
                      : "border-slate-100 bg-slate-50"
                  }`}
                >
                  <Avatar userId={pid} size="sm" />
                  <div>
                    <p className="text-xs font-medium text-slate-700">{access.userName(pid)}</p>
                    <p className="text-[10px] text-slate-400">
                      {access.roleOfUser(pid)?.name ?? ""}
                      {pid === access.userId ? " · tú" : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <AvatarGroup userIds={meeting.participants} />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 text-sm mb-3">Actas vinculadas</h3>
            {linkedMinutes.length === 0 && (
              <p className="text-xs text-slate-400">
                {canCreateMinute
                  ? "Esta reunión aún no tiene acta. Puedes generarla desde el botón superior."
                  : "Esta reunión aún no tiene acta registrada."}
              </p>
            )}
            <div className="space-y-2">
              {linkedMinutes.map((m) => (
                <button
                  key={m.id}
                  onClick={() => navigate(`/app/minutes?open=${m.id}`)}
                  className="w-full text-left p-3 rounded-lg bg-slate-50 border border-slate-100 hover:border-sky-200 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-slate-700">Acta del {m.date}</span>
                    <Badge status="signed" size="sm" />
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{m.description}</p>
                </button>
              ))}
            </div>
            {generated && (
              <p className="text-[11px] text-green-600 mt-2">Acta generada correctamente.</p>
            )}
          </div>
        </div>

        <AccessPanel
          resourceType="MEETING"
          resourceId={meeting.id}
          projectId={meeting.project}
          label={`Reunión: ${meeting.topic}`}
        />
      </div>
    </div>
  );
}
