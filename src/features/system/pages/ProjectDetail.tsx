import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Badge from "@/features/system/components/ui/Badge";
import Button from "@/features/system/components/ui/Button";
import Modal from "@/features/system/components/ui/Modal";
import WizardModal from "@/features/system/components/ui/WizardModal";
import TimeBar, { calcTimeProgress } from "@/features/system/components/ui/TimeBar";
import ProgressBar from "@/features/system/components/ui/ProgressBar";
import Avatar, { AvatarGroup } from "@/features/system/components/ui/Avatar";
import { useWizardValidation } from "@/features/system/components/ui/useWizardValidation";
import { useData } from "@/features/system/context/DataContext";
import { useAccess } from "@/features/system/security/useAccess";
import RestrictedNotice from "@/features/system/components/access/RestrictedNotice";
import AccessPanel from "@/features/system/components/access/AccessPanel";
import type { PermissionKey, Project, Task } from "@/features/system/data/types";
import { newId } from "@/features/system/services/repository";

type TabDef = { label: string; permission?: PermissionKey };
const TABS: TabDef[] = [
  { label: "Resumen" },
  { label: "Tareas", permission: "TASK_VIEW" },
  { label: "Informes", permission: "REPORT_VIEW" },
  { label: "Documentos", permission: "DOC_VIEW" },
  { label: "Archivos generales", permission: "DOC_VIEW" },
  { label: "Bitácoras", permission: "LOG_VIEW" },
  { label: "Actas", permission: "MINUTE_VIEW" },
  { label: "Reuniones", permission: "MEETING_VIEW" },
  { label: "Visitas", permission: "VISIT_VIEW" },
  { label: "Correos", permission: "EMAIL_VIEW" },
];
const inputCls = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400";
const thCls = "px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider";
const tdCls = "px-4 py-3 text-sm text-slate-700";

export default function ProjectDetail() {
  const { id: projectId = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tab, setTab] = useState("Resumen");
  const [showEdit, setShowEdit] = useState(false);
  const [editData, setEditData] = useState<Project | null>(null);

  const { state, saveProject } = useData();
  const access = useAccess();

  const project = state.projects.find((p) => p.id === projectId);
  if (!project) {
    return <RestrictedNotice title="Proyecto no encontrado" message="El proyecto que buscas no existe o fue eliminado." />;
  }
  if (!access.canAccessProject(projectId)) {
    return (
      <RestrictedNotice
        title="No tienes acceso a este proyecto"
        message="No eres el responsable ni un miembro asignado a este proyecto. Un gerente o el administrador puede concederte acceso."
      />
    );
  }

  const manager = state.users.find((u) => u.id === project.manager);
  const projectTasks = access.tasks.filter((t) => t.project === projectId);
  const projectReports = state.reports.filter((r) => r.project === projectId);
  const projectDocs = state.documents.filter((d) => d.project === projectId);
  const projectLogs = state.logEntries.filter((l) => l.project === projectId);
  const projectMinutes = access.minutes.filter((m) => m.project === projectId);
  const projectMeetings = access.meetings.filter((m) => m.project === projectId);
  const projectVisits = access.visits.filter((v) => v.project === projectId);
  const projectEmails = state.emails.filter((e) => e.project === projectId);

  const visibleTabs = TABS.filter((t) => !t.permission || access.hasPermission(t.permission));
  const activeTab = visibleTabs.some((t) => t.label === tab) ? tab : visibleTabs[0]?.label ?? "Resumen";
  const canManageProject = access.canManageProject(projectId);

  const { label: timeLabel, color: timeColor } = calcTimeProgress(project.startDate, project.endDate, project.status === "completed");

  function openEdit() {
    if (!project) return;
    setEditData({ ...project });
    setShowEdit(true);
  }
  function saveEdit() {
    if (!editData) return;
    saveProject(editData);
    setShowEdit(false);
  }

  return (
    <div className="flex flex-col h-full">
      {/* Project header */}
      <div className="bg-white border-b border-slate-200 px-6 pt-5 pb-0">
        <button onClick={() => navigate("/app/projects")} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-4 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Proyectos
        </button>
        <div className="flex items-start justify-between mb-5">
          <div className="flex-1 min-w-0 mr-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: project.color }} />
              <Badge status={project.status} />
            </div>
            <h1 className="text-xl font-bold text-slate-800 mb-1">{project.name}</h1>
            <p className="text-sm text-slate-500 mb-3">{project.description}</p>
            <div className="flex items-center gap-6 text-xs text-slate-500">
              <span>Responsable: <b className="text-slate-700">{manager?.name ?? "—"}</b></span>
              <span>Tareas: <b className="text-slate-700">{project.tasksCompleted}/{project.tasks}</b></span>
              <span>Equipo: <b className="text-slate-700">{project.members.length}</b></span>
            </div>
          </div>
          {/* Time progress panel */}
          <div className="w-60 shrink-0">
            <div className="bg-slate-50 rounded-xl border border-slate-100 p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Tiempo del contrato</p>
              <TimeBar startDate={project.startDate} endDate={project.endDate} completed={project.status === "completed"} showDates={false} />
              <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                <div className="flex justify-between">
                  <span>Inicio</span>
                  <span className="font-medium text-slate-700">{formatDate(project.startDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Fin estimado</span>
                  <span className="font-medium text-slate-700">{formatDate(project.endDate)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-100">
                  <span>Tiempo restante</span>
                  <span className="font-bold" style={{ color: timeColor }}>{timeLabel}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="ml-3 shrink-0">
            {access.hasPermission("PROJECT_EDIT") && canManageProject && (
              <Button variant="secondary" size="sm" onClick={openEdit}
                icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>}
              >
                Editar proyecto
              </Button>
            )}
          </div>
        </div>
        {/* Tabs */}
        <div className="flex gap-0 overflow-x-auto scrollbar-hide -mb-px">
          {visibleTabs.map((t) => (
            <button
              key={t.label}
              onClick={() => setTab(t.label)}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-all ${
                activeTab === t.label ? "border-sky-500 text-sky-600" : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "Resumen" && <TabResumen project={project} projectTasks={projectTasks} projectMeetings={projectMeetings} projectDocs={projectDocs} />}
            {activeTab === "Tareas" && <TabTareas tasks={projectTasks} projectId={projectId} />}
            {activeTab === "Informes" && <TabInformes reports={projectReports} versions={state.reportVersions} reviews={state.reportReviews} projectId={projectId} />}
            {activeTab === "Documentos" && <TabDocumentos docs={projectDocs} projectId={projectId} />}
            {activeTab === "Archivos generales" && <TabArchivosGenerales projectId={projectId} />}
            {activeTab === "Bitácoras" && <TabBitacoras logs={projectLogs} projectId={projectId} />}
            {activeTab === "Actas" && <TabActas minutes={projectMinutes} projectId={projectId} />}
            {activeTab === "Reuniones" && <TabReuniones meetings={projectMeetings} projectId={projectId} />}
            {activeTab === "Visitas" && <TabVisitas visits={projectVisits} projectId={projectId} />}
            {activeTab === "Correos" && <TabCorreos emails={projectEmails} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Edit modal */}
      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Editar proyecto">
        {editData && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); saveEdit(); }}>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Nombre del proyecto</label>
              <input value={editData.name} onChange={(e) => setEditData({ ...editData, name: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label>
              <textarea rows={3} value={editData.description} onChange={(e) => setEditData({ ...editData, description: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Estado del proyecto</label>
              <select value={editData.status} onChange={(e) => setEditData({ ...editData, status: e.target.value as Project["status"] })} className={inputCls}>
                <option value="active">Activo</option>
                <option value="in_progress">En progreso</option>
                <option value="completed">Finalizado</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha de inicio</label>
                <input type="date" value={editData.startDate} onChange={(e) => setEditData({ ...editData, startDate: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha estimada de finalización</label>
                <input type="date" value={editData.endDate} onChange={(e) => setEditData({ ...editData, endDate: e.target.value })} className={inputCls} />
                {editData.endDate && (
                  <p className="text-xs mt-1 font-medium" style={{ color: calcTimeProgress(editData.startDate, editData.endDate, editData.status === "completed").color }}>
                    {calcTimeProgress(editData.startDate, editData.endDate, editData.status === "completed").label}
                  </p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setShowEdit(false)}>Cancelar</Button>
              <Button type="submit">Guardar cambios</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
}

// --- TAB RESUMEN ---
function TabResumen({ project, projectTasks, projectMeetings, projectDocs }: any) {
  const { state, saveProject, notify } = useData();
  const access = useAccess();
  const [showTeam, setShowTeam] = useState(false);
  const [selected, setSelected] = useState<string[]>(project.members);

  const canManage = access.canManageProject(project.id);
  const memberUsers = state.users.filter((u: any) => project.members.includes(u.id));

  function openTeam() {
    setSelected(project.members);
    setShowTeam(true);
  }
  function saveTeam() {
    const next: string[] = Array.from(new Set([...selected, project.manager]));
    const added = next.filter((id) => !project.members.includes(id));
    const removed = project.members.filter((id: string) => !next.includes(id));
    saveProject({ ...project, members: next });
    added.forEach((id: string) =>
      notify({ userId: id, title: "Has sido agregado a un proyecto", body: project.name, type: "SYSTEM" })
    );
    removed.forEach((id: string) =>
      notify({ userId: id, title: "Ya no perteneces a este proyecto", body: project.name, type: "SYSTEM" })
    );
    setShowTeam(false);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-5">
        <div className="bg-white rounded-xl border border-slate-100 p-5">
          <h3 className="font-semibold text-slate-700 mb-3 text-sm">Tareas pendientes</h3>
          <div className="space-y-2">
            {projectTasks.filter((t: any) => t.status !== "approved").slice(0, 4).map((t: any) => (
              <div key={t.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <span className="text-sm text-slate-700">{t.title}</span>
                <div className="flex items-center gap-2">
                  <Badge status={t.priority} size="sm" />
                  <Badge status={t.status} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-5">
          <h3 className="font-semibold text-slate-700 mb-3 text-sm">Últimos documentos</h3>
          {projectDocs.slice(0, 3).map((d: any) => (
            <div key={d.id} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
              <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-mono text-slate-600">{d.type}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-700 truncate">{d.name}</p>
                <p className="text-xs text-slate-400">{d.date}</p>
              </div>
              <Badge status={d.status} size="sm" />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-5">
        <div className="bg-white rounded-xl border border-slate-100 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-700 text-sm">Equipo del proyecto</h3>
            {canManage && (
              <button onClick={openTeam} className="text-xs text-sky-500 hover:underline font-medium">
                Gestionar
              </button>
            )}
          </div>
          <div className="space-y-2.5">
            {memberUsers.map((u: any) => (
              <div key={u.id} className="flex items-center gap-2.5">
                <Avatar userId={u.id} size="xs" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-700 truncate">{u.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {u.id === project.manager ? "Responsable" : u.role}
                  </p>
                </div>
              </div>
            ))}
            {memberUsers.length === 0 && <p className="text-xs text-slate-400">Sin miembros asignados.</p>}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-5">
          <h3 className="font-semibold text-slate-700 mb-3 text-sm">Próximas reuniones</h3>
          <div className="space-y-3">
            {projectMeetings.slice(0, 3).map((m: any) => (
              <div key={m.id} className="flex gap-3 p-3 rounded-lg bg-slate-50">
                <div className="w-8 h-8 rounded-lg bg-sky-100 flex items-center justify-center text-sm">👥</div>
                <div>
                  <p className="text-xs font-medium text-slate-700">{m.topic}</p>
                  <p className="text-xs text-slate-400">{m.date} · {m.time}</p>
                </div>
              </div>
            ))}
            {projectMeetings.length === 0 && <p className="text-xs text-slate-400">No hay reuniones programadas.</p>}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-5">
          <h3 className="font-semibold text-slate-700 mb-3 text-sm">Estadísticas</h3>
          <div>
            <div className="flex justify-between text-xs mb-1.5"><span className="text-slate-500">Tareas completadas</span><span className="font-medium text-slate-700">{project.tasksCompleted}/{project.tasks}</span></div>
            <ProgressBar value={project.tasks ? Math.round((project.tasksCompleted / project.tasks) * 100) : 0} color={project.color} size="sm" />
          </div>
        </div>
      </div>

      {/* Gestionar equipo */}
      <Modal isOpen={showTeam} onClose={() => setShowTeam(false)} title="Gestionar equipo">
        <p className="text-xs text-slate-500 mb-3">
          Marca los usuarios que tendrán acceso a <b>{project.name}</b>. El responsable siempre permanece en el equipo.
        </p>
        <div className="space-y-2 max-h-[320px] overflow-y-auto">
          {state.users.filter((u: any) => u.status === "active").map((u: any) => {
            const isManager = u.id === project.manager;
            const checked = isManager || selected.includes(u.id);
            return (
              <label
                key={u.id}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                  checked ? "border-sky-200 bg-sky-50" : "border-slate-100 hover:bg-slate-50"
                } ${isManager ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={isManager}
                  onChange={() =>
                    setSelected((prev) =>
                      prev.includes(u.id) ? prev.filter((id) => id !== u.id) : [...prev, u.id]
                    )
                  }
                  className="w-4 h-4 rounded border-slate-300 accent-sky-500"
                />
                <div
                  className="w-7 h-7 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                  style={{ background: u.color }}
                >
                  {u.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{u.name}</p>
                  <p className="text-xs text-slate-400 truncate">{isManager ? "Responsable" : u.role}</p>
                </div>
              </label>
            );
          })}
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="secondary" onClick={() => setShowTeam(false)}>Cancelar</Button>
          <Button onClick={saveTeam}>Guardar equipo</Button>
        </div>
      </Modal>
    </div>
  );
}

// --- TAB TAREAS ---
function TabTareas({ tasks, projectId }: { tasks: any[]; projectId: string }) {
  const navigate = useNavigate();
  const access = useAccess();
  const [view, setView] = useState<"list" | "kanban">("list");
  const [showModal, setShowModal] = useState(false);
  const canCreate = access.hasPermission("TASK_CREATE") && access.canManageProject(projectId);
  const columns = ["assigned", "submitted", "returned", "approved"];
  const colLabels: Record<string, string> = { assigned: "Asignada", submitted: "Pendiente de confirmación", returned: "Devuelta", approved: "Aprobada" };
  const colColors: Record<string, string> = { assigned: "#0EA5E9", submitted: "#8B5CF6", returned: "#F59E0B", approved: "#16A34A" };

  const activeColumns = columns.filter((c) => tasks.some((t: any) => t.status === c));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          {(["list", "kanban"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${view === v ? "bg-sky-500 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
              {v === "list" ? "Lista" : "Kanban"}
            </button>
          ))}
        </div>
        {canCreate && (
          <Button size="sm" onClick={() => setShowModal(true)}
            icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >Crear tarea</Button>
        )}
      </div>

      {view === "list" ? (
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>{["Tarea", "Responsable", "Prioridad", "Estado", "Tiempo restante"].map((h) => <th key={h} className={thCls}>{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {tasks.map((t: any) => {
                const tp = calcTimeProgress(t.startDate, t.dueDate, t.status === "approved");
                return (
                  <tr key={t.id} onClick={() => navigate("/app/tasks/" + t.id)} className="hover:bg-slate-50/50 cursor-pointer transition-colors">
                    <td className={tdCls}><span className="font-medium text-slate-800">{t.title}</span></td>
                    <td className={tdCls}><Avatar userId={t.assignee} size="sm" showName /></td>
                    <td className={tdCls}><Badge status={t.priority} size="sm" /></td>
                    <td className={tdCls}><Badge status={t.status} size="sm" /></td>
                    <td className={tdCls}><span className="text-xs font-medium" style={{ color: tp.color }}>{tp.label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {activeColumns.map((col) => {
            const colTasks = tasks.filter((t: any) => t.status === col);
            return (
              <div key={col} className="bg-slate-50 rounded-xl p-3 min-w-[200px]">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full" style={{ background: colColors[col] }} />
                  <span className="text-xs font-semibold text-slate-600">{colLabels[col]}</span>
                  <span className="ml-auto text-xs text-slate-400">{colTasks.length}</span>
                </div>
                <div className="space-y-2">
                  {colTasks.map((t: any) => {
                    const tp = calcTimeProgress(t.startDate, t.dueDate, t.status === "approved");
                    return (
                      <motion.div key={t.id} layout onClick={() => navigate("/app/tasks/" + t.id)} className="bg-white rounded-lg border border-slate-100 p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
                        <p className="text-xs font-medium text-slate-700 mb-2">{t.title}</p>
                        <div className="flex items-center justify-between mb-2">
                          <Badge status={t.priority} size="sm" />
                          <Avatar userId={t.assignee} size="xs" />
                        </div>
                        <p className="text-[10px] font-medium" style={{ color: tp.color }}>{tp.label}</p>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Crear tarea">
        <NewTaskWizard projectId={projectId} onClose={() => setShowModal(false)} />
      </Modal>
    </div>
  );
}

// --- TAB INFORMES ---
function TabInformes({ reports, versions, reviews, projectId }: any) {
  const [selected, setSelected] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [viewVersion, setViewVersion] = useState<any>(null);
  const { state } = useData();
  const access = useAccess();
  const selectedReport = reports.find((r: any) => r.id === selected);
  const canCreate = access.hasPermission("REPORT_CREATE") && access.canManageProject(projectId);

  if (selected && selectedReport) {
    const rVersions = versions.filter((v: any) => v.reportId === selected);
    const rReviews = reviews.filter((v: any) => v.reportId === selected);
    return (
      <div>
        <button onClick={() => setSelected(null)} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Informes del proyecto
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="bg-white rounded-xl border border-slate-100 p-5 mb-5">
              <h3 className="font-bold text-slate-800 mb-2">{selectedReport.title}</h3>
              <div className="flex items-center gap-3 mt-2">
                <Badge status={selectedReport.status} />
                <span className="text-xs text-slate-400">Versión {selectedReport.version}</span>
                <Avatar userId={selectedReport.responsible} size="xs" showName />
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-100 p-5">
              <h3 className="font-semibold text-slate-700 mb-4 text-sm">Historial de versiones</h3>
              <div className="space-y-3">
                {rVersions.map((v: any) => (
                  <div key={v.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs font-mono font-bold text-slate-600">{v.version}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1"><Badge status={v.status} size="sm" /><span className="text-xs text-slate-400">{v.date}</span></div>
                      <p className="text-xs text-slate-600">{v.notes}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setViewVersion(v)}>Ver</Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 mb-4 text-sm">Historial de revisiones</h3>
            <div className="space-y-4">
              {rReviews.map((r: any) => (
                <div key={r.id} className="p-4 rounded-lg border border-slate-100 bg-slate-50">
                  <div className="flex items-center justify-between mb-2"><Avatar userId={r.reviewer} size="sm" showName /><Badge status={r.status} size="sm" /></div>
                  <p className="text-xs text-slate-500 mb-1">{r.date}</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{r.observations}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Modal isOpen={!!viewVersion} onClose={() => setViewVersion(null)} title={`Versión v${viewVersion?.version ?? ""}`}>
          {viewVersion && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Badge status={viewVersion.status} size="sm" />
                <span className="text-xs text-slate-400">{viewVersion.date}</span>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Notas</p>
                <p className="text-sm text-slate-600 leading-relaxed">{viewVersion.notes}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Elaborado por</p>
                <Avatar userId={viewVersion.author} size="sm" showName />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Archivos de la versión ({viewVersion.files?.length ?? 0})
                </p>
                {(viewVersion.files?.length ?? 0) > 0 ? (
                  <ul className="space-y-1.5">
                    {viewVersion.files.map((f: any) => (
                      <li key={f.id} className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                        <span className="text-[10px] font-bold text-sky-600 bg-sky-50 rounded px-1.5 py-0.5 shrink-0">{f.type}</span>
                        <span className="truncate flex-1">{f.name}</span>
                        <span className="text-[11px] text-slate-400 shrink-0">{f.size}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">Esta versión no tiene archivos registrados.</p>
                )}
              </div>
            </div>
          )}
        </Modal>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-slate-700">Informes del proyecto</h3>
        {canCreate && <Button size="sm" onClick={() => setShowModal(true)}>Nuevo informe</Button>}
      </div>
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50"><tr>{["Informe","Responsable","Versión","Estado","Revisión","Actualizado",""].map((h) => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-50">
            {reports.map((r: any) => (
              <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                <td className={tdCls}><span className="font-medium">{r.title}</span></td>
                <td className={tdCls}><Avatar userId={r.responsible} size="xs" showName /></td>
                <td className={`${tdCls} font-mono text-xs`}>v{r.version}</td>
                <td className={tdCls}><Badge status={r.status} size="sm" /></td>
                <td className={tdCls}><Badge status={r.reviewStatus} size="sm" /></td>
                <td className={`${tdCls} text-slate-400`}>{r.updatedAt}</td>
                <td className={tdCls}><Button variant="ghost" size="sm" onClick={() => setSelected(r.id)}>Ver detalle</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {reports.length === 0 && <div className="py-12 text-center text-sm text-slate-400">No hay informes registrados.</div>}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nuevo informe">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setShowModal(false); }}>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Título</label><input className={inputCls} /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Responsable</label><select className={inputCls}>{state.users.map((u) => <option key={u.id}>{u.name}</option>)}</select></div>
          <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button><Button type="submit">Crear</Button></div>
        </form>
      </Modal>
    </div>
  );
}

// --- TAB DOCUMENTOS ---
function TabDocumentos({ docs, projectId }: { docs: any[]; projectId: string }) {
  const [showModal, setShowModal] = useState(false);
  const access = useAccess();
  const canManage = access.hasPermission("DOC_MANAGE") && access.canManageProject(projectId);
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-slate-700">Documentos recibidos</h3>
        {canManage && <Button size="sm" onClick={() => setShowModal(true)}>Subir documento</Button>}
      </div>
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50"><tr>{["Nombre","Tipo","Fecha","Usuario","Estado","Tamaño",""].map((h) => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-50">
            {docs.map((d: any) => (
              <tr key={d.id} className="hover:bg-slate-50/50 transition-colors">
                <td className={tdCls}><span className="font-medium">{d.name}</span></td>
                <td className={tdCls}><span className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded">{d.type}</span></td>
                <td className={`${tdCls} text-slate-400`}>{d.date}</td>
                <td className={tdCls}><Avatar userId={d.user} size="xs" showName /></td>
                <td className={tdCls}><Badge status={d.status} size="sm" /></td>
                <td className={`${tdCls} text-slate-400`}>{d.size}</td>
                <td className={tdCls}><button className="text-sky-500 hover:underline text-xs">Descargar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Subir documento">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setShowModal(false); }}>
          {["Nombre","Descripción"].map((l) => <div key={l}><label className="block text-sm font-medium text-slate-700 mb-1.5">{l}</label><input className={inputCls} /></div>)}
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Archivo</label><input type="file" className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-sky-50 file:text-sky-600" /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha de recepción</label><input type="date" className={inputCls} /></div>
          <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button><Button type="submit">Subir</Button></div>
        </form>
      </Modal>
    </div>
  );
}

// --- TAB ARCHIVOS GENERALES ---
const FILE_TYPES = ["PDF", "DOCX", "XLSX", "DWG", "JPG", "PNG", "ZIP", "Otro"];
const typeColors: Record<string, string> = { PDF: "bg-red-50 text-red-600", DOCX: "bg-blue-50 text-blue-600", XLSX: "bg-green-50 text-green-600", DWG: "bg-amber-50 text-amber-600", JPG: "bg-purple-50 text-purple-600", PNG: "bg-purple-50 text-purple-600", ZIP: "bg-slate-100 text-slate-600", Otro: "bg-slate-100 text-slate-500" };

function TabArchivosGenerales({ projectId }: { projectId: string }) {
  const [showModal, setShowModal] = useState(false);
  const access = useAccess();
  const canManage = access.hasPermission("DOC_MANAGE") && access.canManageProject(projectId);
  const [files] = useState([
    { id: "ag1", name: "Contrato_Addenda_2.pdf", type: "PDF", description: "Addenda contractual número 2", date: "2026-09-01", size: "1.2 MB" },
    { id: "ag2", name: "Planos_DWG_Rev4.dwg", type: "DWG", description: "Planos actualizados revisión 4", date: "2026-09-05", size: "38.4 MB" },
    { id: "ag3", name: "Cronograma_Actualizado.xlsx", type: "XLSX", description: "Cronograma maestro actualizado", date: "2026-09-08", size: "2.1 MB" },
  ]);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-semibold text-slate-700">Archivos generales</h3>
          <p className="text-xs text-slate-400 mt-0.5">Archivos del proyecto no clasificados en otras categorías</p>
        </div>
        {canManage && (
          <Button size="sm" onClick={() => setShowModal(true)}
            icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
        >Subir archivo</Button>
        )}
      </div>
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50"><tr>{["Nombre","Tipo","Descripción","Fecha","Tamaño",""].map((h) => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-50">
            {files.map((f) => (
              <tr key={f.id} className="hover:bg-slate-50/50 transition-colors">
                <td className={tdCls}><span className="font-medium">{f.name}</span></td>
                <td className={tdCls}><span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${typeColors[f.type] || typeColors["Otro"]}`}>{f.type}</span></td>
                <td className={`${tdCls} text-slate-400`}><span className="line-clamp-1">{f.description}</span></td>
                <td className={`${tdCls} text-slate-400`}>{f.date}</td>
                <td className={`${tdCls} text-slate-400`}>{f.size}</td>
                <td className={tdCls}>
                  <div className="flex gap-2">
                    <button className="text-sky-500 hover:underline text-xs">Ver</button>
                    <button className="text-sky-500 hover:underline text-xs">Descargar</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {files.length === 0 && <div className="py-12 text-center text-sm text-slate-400">No hay archivos generales registrados.</div>}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Subir archivo general">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setShowModal(false); }}>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Nombre del archivo <span className="text-red-500">*</span></label><input className={inputCls} placeholder="Nombre descriptivo" /></div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Tipo de archivo</label>
            <select className={inputCls}>
              {FILE_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción (opcional)</label><textarea rows={2} className={inputCls} /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Archivo <span className="text-red-500">*</span></label><input type="file" className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-sky-50 file:text-sky-600 hover:file:bg-sky-100" /></div>
          <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button><Button type="submit">Subir archivo</Button></div>
        </form>
      </Modal>
    </div>
  );
}

// --- TAB BITÁCORAS ---
function TabBitacoras({ logs, projectId }: { logs: any[]; projectId: string }) {
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const access = useAccess();
  const canCreate = access.hasPermission("LOG_CREATE") && access.canAccessProject(projectId);
  const log = logs.find((l: any) => l.id === selected);

  if (selected && log) {
    return (
      <div>
        <button onClick={() => setSelected(null)} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Bitácoras
        </button>
        <LogDetail log={log} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-slate-700">Bitácoras</h3>
        {canCreate && <Button size="sm" onClick={() => setShowModal(true)}>Crear bitácora</Button>}
      </div>
      <div className="space-y-3">
        {logs.map((l: any) => (
          <div key={l.id} onClick={() => setSelected(l.id)} className="bg-white rounded-xl border border-slate-100 p-5 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Avatar userId={l.user} size="sm" showName />
                <span className="text-xs text-slate-400">{l.date}</span>
                {l.reportNumber && <span className="text-xs font-mono text-slate-400">{l.reportNumber}</span>}
              </div>
              <Badge status={l.status} size="sm" />
            </div>
            <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">{l.content}</p>
          </div>
        ))}
        {logs.length === 0 && <div className="py-12 text-center text-sm text-slate-400">No hay registros de bitácora.</div>}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Crear bitácora" size="lg">
        <LogWizard onClose={() => setShowModal(false)} />
      </Modal>
    </div>
  );
}

function LogDetail({ log }: { log: any }) {
  const [signed, setSigned] = useState(!!log.signedDoc);
  const [showUpload, setShowUpload] = useState(false);
  const statusPct = signed ? 100 : 50;

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-100 p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="font-bold text-slate-800 text-lg mb-1">Bitácora de visita de campo</h2>
            <div className="flex items-center gap-3">
              <Badge status={signed ? "signed" : "generated"} />
              <span className="text-xs font-mono text-slate-400">{log.reportNumber}</span>
              <span className="text-xs text-slate-400">{log.date}</span>
            </div>
          </div>
        </div>
        {/* Progress line */}
        <div className="flex items-center gap-4 mt-4 p-4 bg-slate-50 rounded-xl">
          <div className={`flex items-center gap-2 ${statusPct >= 50 ? "text-sky-600" : "text-slate-400"}`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${statusPct >= 50 ? "bg-sky-500" : "bg-slate-200"}`}>1</div>
            <span className="text-xs font-semibold">Generada</span>
          </div>
          <div className="flex-1 h-0.5 bg-slate-200 relative">
            <div className="absolute left-0 top-0 h-full bg-sky-400 transition-all duration-500" style={{ width: statusPct >= 100 ? "100%" : "0%" }} />
          </div>
          <div className={`flex items-center gap-2 ${statusPct >= 100 ? "text-green-600" : "text-slate-400"}`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${statusPct >= 100 ? "bg-green-500" : "bg-slate-200"}`}>2</div>
            <span className="text-xs font-semibold">Firmada</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 text-sm mb-3">Información de la visita</h3>
            <dl className="space-y-2 text-sm">
              {[["Ubicación",log.location],["Número de reporte",log.reportNumber],["Hora inicio",log.startTime],["Hora fin",log.endTime],["Duración",log.duration]].map(([k,v])=>(
                <div key={k} className="flex gap-3"><dt className="text-slate-400 w-32 shrink-0 text-xs">{k}</dt><dd className="text-slate-700 font-medium text-xs">{v}</dd></div>
              ))}
            </dl>
          </div>
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 text-sm mb-3">Detalles</h3>
            {[["Objetivo",log.objective],["Actividades realizadas",log.activities],["Observaciones",log.observations]].map(([k,v])=>(
              <div key={k} className="mb-3 last:mb-0">
                <p className="text-xs text-slate-400 mb-1">{k}</p>
                <p className="text-sm text-slate-700 leading-relaxed">{v}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 text-sm mb-3">Responsables</h3>
            <dl className="space-y-2 text-sm">
              {[["Ejecutó",log.executedBy],["Revisó",log.reviewedBy],["Consultor",log.consultantName],["Especialidad",log.specialty],["Elaborado por",log.elaboratedBy]].map(([k,v])=>(
                <div key={k} className="flex gap-3"><dt className="text-slate-400 w-28 shrink-0 text-xs">{k}</dt><dd className="text-slate-700 font-medium text-xs">{v}</dd></div>
              ))}
            </dl>
          </div>
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 text-sm mb-4">Documentos</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-xs font-mono font-bold text-red-600">PDF</div>
                <div className="flex-1">
                  <p className="text-xs font-medium text-slate-700">Bitácora generada</p>
                  <p className="text-[10px] text-slate-400">{log.generatedDoc}</p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm">Ver</Button>
                  <Button variant="ghost" size="sm">↓</Button>
                </div>
              </div>
              {signed && log.signedDoc ? (
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                  <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-xs font-mono font-bold text-green-600">PDF</div>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-green-700">Bitácora firmada</p>
                    <p className="text-[10px] text-green-500">{log.signedDoc}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm">Ver</Button>
                    <Button variant="ghost" size="sm">↓</Button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setSigned(true)}
                  className="w-full flex items-center gap-3 p-3 border-2 border-dashed border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50 transition-colors text-left"
                >
                  <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  <span className="text-xs text-slate-500 font-medium">Subir bitácora firmada</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LogWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const { validate, getFieldError, fieldCls } = useWizardValidation();
  const [form, setForm] = useState({
    projectName: "",
    location: "",
    date: "",
    reportNumber: "",
    startTime: "",
    endTime: "",
    duration: "",
    objective: "",
    activities: "",
    observations: "",
    participants: [] as string[],
    executedBy: "",
    reviewedBy: "",
    consultantName: "",
    specialty: "",
    elaboratedBy: "",
  });

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  function toggleParticipant(name: string) {
    setForm((prev) => ({
      ...prev,
      participants: prev.participants.includes(name)
        ? prev.participants.filter((n) => n !== name)
        : [...prev.participants, name],
    }));
  }

  function handleFinish() {
    if (!validate(form, {
      projectName: { required: true, label: "Nombre del proyecto" },
      location: { required: true, label: "Ubicación" },
      date: { required: true, label: "Fecha" },
    })) return;
    onClose();
  }

  return (
    <WizardModal
      isOpen
      onClose={onClose}
      title="Crear bitácora"
      steps={[
        { label: "Proyecto" },
        { label: "Horario" },
        { label: "Detalles" },
        { label: "Equipo" },
        { label: "Consultor" },
      ]}
      currentStep={step}
      onStepChange={setStep}
      onFinish={handleFinish}
      finishLabel="Generar bitácora"
      size="lg"
    >
      {step === 0 && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Nombre del proyecto <span className="text-red-500">*</span>
            </label>
            <input
              value={form.projectName}
              onChange={(e) => set("projectName", e.target.value)}
              placeholder="Nombre del proyecto"
              className={fieldCls("projectName")}
            />
            {getFieldError("projectName") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("projectName")}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Ubicación <span className="text-red-500">*</span>
            </label>
            <input
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
              placeholder="Dirección o referencia del lugar"
              className={fieldCls("location")}
            />
            {getFieldError("location") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("location")}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Fecha <span className="text-red-500">*</span>
              </label>
              <input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} className={fieldCls("date")} />
              {getFieldError("date") && (
                <p className="text-xs text-red-500 mt-1">{getFieldError("date")}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Número de reporte</label>
              <input value={form.reportNumber} onChange={(e) => set("reportNumber", e.target.value)} placeholder="BIT-2026-XXX" className={fieldCls("reportNumber")} />
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Hora inicio</label>
              <input type="time" value={form.startTime} onChange={(e) => set("startTime", e.target.value)} className={fieldCls("startTime")} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Hora fin</label>
              <input type="time" value={form.endTime} onChange={(e) => set("endTime", e.target.value)} className={fieldCls("endTime")} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Duración</label>
              <input value={form.duration} onChange={(e) => set("duration", e.target.value)} placeholder="Ej: 3h 30min" className={fieldCls("duration")} />
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          {[
            { field: "objective", label: "Objetivo de la visita", rows: 3 },
            { field: "activities", label: "Actividades realizadas", rows: 3 },
            { field: "observations", label: "Observaciones y/o comentarios", rows: 3 },
          ].map(({ field, label, rows }) => (
            <div key={field}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
              <textarea rows={rows} value={(form as any)[field]} onChange={(e) => set(field, e.target.value)} placeholder={`Describe ${label.toLowerCase()}...`} className={fieldCls(field)} />
            </div>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-2">Participantes</label>
            <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
              {["Carlos Martínez", "Ana López", "Roberto García", "María Rodríguez"].map((name) => (
                <label
                  key={name}
                  className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer border transition-colors ${
                    form.participants.includes(name)
                      ? "border-sky-200 bg-sky-50"
                      : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <input type="checkbox" checked={form.participants.includes(name)} onChange={() => toggleParticipant(name)} className="accent-sky-500" />
                  <span className="text-sm text-slate-700">{name}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Ejecutó</label>
              <input value={form.executedBy} onChange={(e) => set("executedBy", e.target.value)} className={fieldCls("executedBy")} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Revisó</label>
              <input value={form.reviewedBy} onChange={(e) => set("reviewedBy", e.target.value)} className={fieldCls("reviewedBy")} />
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nombre del consultor</label>
              <input value={form.consultantName} onChange={(e) => set("consultantName", e.target.value)} className={fieldCls("consultantName")} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Especialidad</label>
              <input value={form.specialty} onChange={(e) => set("specialty", e.target.value)} className={fieldCls("specialty")} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Elaborado por</label>
            <input value={form.elaboratedBy} onChange={(e) => set("elaboratedBy", e.target.value)} className={fieldCls("elaboratedBy")} />
          </div>
        </div>
      )}
    </WizardModal>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3 pb-2 border-b border-slate-100">{title}</h4>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

// --- TAB ACTAS ---
function TabActas({ minutes, projectId }: { minutes: any[]; projectId: string }) {
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const { saveMinute } = useData();
  const access = useAccess();
  const canCreate = access.hasPermission("MINUTE_CREATE") && access.canAccessProject(projectId);
  const [form, setForm] = useState({ date: "", description: "", meetingId: "" });

  const projectMeetings = access.meetings.filter((m) => m.project === projectId);
  const selectedMinute = selected ? minutes.find((m: any) => m.id === selected) : null;

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.date || !form.description.trim() || !access.userId) return;
    const minute = {
      id: newId("mi"),
      project: projectId,
      date: form.date,
      responsible: access.userId,
      description: form.description.trim(),
      meetingId: form.meetingId || undefined,
    };
    saveMinute(minute);
    setForm({ date: "", description: "", meetingId: "" });
    setShowModal(false);
    setSelected(minute.id);
  }

  if (selectedMinute) {
    const linkedMeeting = selectedMinute.meetingId
      ? projectMeetings.find((m) => m.id === selectedMinute.meetingId)
      : null;
    return (
      <div className="space-y-5">
        <button onClick={() => setSelected(null)} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Actas del proyecto
        </button>
        <div className="bg-white rounded-xl border border-slate-100 p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-slate-800">Acta del {selectedMinute.date}</h3>
              <div className="flex items-center gap-3 mt-2">
                <Avatar userId={selectedMinute.responsible} size="xs" showName />
                {linkedMeeting && <span className="text-xs text-slate-400">Reunión: {linkedMeeting.topic}</span>}
              </div>
            </div>
            <Badge status="signed" size="sm" />
          </div>
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{selectedMinute.description}</p>
        </div>
        <AccessPanel
          resourceType="ACTA"
          resourceId={selectedMinute.id}
          projectId={projectId}
          label={`Acta del ${selectedMinute.date}`}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-slate-700">Actas</h3>
        {canCreate && <Button size="sm" onClick={() => setShowModal(true)}>Crear acta</Button>}
      </div>
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50"><tr>{["Fecha","Responsable","Descripción",""].map((h) => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-50">
            {minutes.map((m: any) => (
              <tr key={m.id} className="hover:bg-slate-50/50 cursor-pointer" onClick={() => setSelected(m.id)}>
                <td className={`${tdCls} text-slate-400`}>{m.date}</td>
                <td className={tdCls}><Avatar userId={m.responsible} size="xs" showName /></td>
                <td className={tdCls}><span className="line-clamp-2">{m.description}</span></td>
                <td className={tdCls}><Button variant="ghost" size="sm">Ver</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {minutes.length === 0 && <div className="py-12 text-center text-sm text-slate-400">No hay actas registradas para este proyecto.</div>}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Crear acta">
        <form className="space-y-4" onSubmit={handleCreate}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha</label>
            <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Reunión relacionada (opcional)</label>
            <select value={form.meetingId} onChange={(e) => setForm({ ...form, meetingId: e.target.value })} className={inputCls}>
              <option value="">Sin reunión vinculada</option>
              {projectMeetings.map((m) => <option key={m.id} value={m.id}>{m.date} · {m.topic}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción / acuerdos</label>
            <textarea rows={5} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} placeholder="Resumen de acuerdos y compromisos..." />
          </div>
          <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button><Button type="submit">Crear</Button></div>
        </form>
      </Modal>
    </div>
  );
}

// --- TAB REUNIONES ---
function TabReuniones({ meetings, projectId }: { meetings: any[]; projectId: string }) {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const access = useAccess();
  const canCreate = access.hasPermission("MEETING_CREATE") && access.canManageProject(projectId);

  const selectedMeeting = selected ? meetings.find((m: any) => m.id === selected) : null;

  if (selectedMeeting) {
    return (
      <div className="space-y-5">
        <button onClick={() => setSelected(null)} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Reuniones del proyecto
        </button>
        <div className="bg-white rounded-xl border border-slate-100 p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="inline-flex items-center rounded-full text-[10px] px-1.5 py-0.5 font-medium bg-sky-50 text-sky-700 ring-1 ring-sky-200">Reunión</span>
                <span className="text-xs text-slate-400">{selectedMeeting.date} · {selectedMeeting.time}</span>
              </div>
              <h3 className="font-bold text-slate-800">{selectedMeeting.topic}</h3>
              <p className="text-sm text-slate-500 mt-1">{selectedMeeting.location}</p>
            </div>
            {canCreate && (
              <Button variant="secondary" size="sm" onClick={() => navigate(`/app/meetings/${selectedMeeting.id}`)}>Ver detalle</Button>
            )}
          </div>
          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Participantes</p>
            <AvatarGroup userIds={selectedMeeting.participants} />
          </div>
        </div>
        <AccessPanel
          resourceType="MEETING"
          resourceId={selectedMeeting.id}
          projectId={projectId}
          label={`Reunión: ${selectedMeeting.topic}`}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-slate-700">Reuniones</h3>
        {canCreate && <Button size="sm" onClick={() => setShowModal(true)}>Programar reunión</Button>}
      </div>
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50"><tr>{["Fecha","Hora","Tema","Lugar","Participantes"].map((h) => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-50">
            {meetings.map((m: any) => (
              <tr key={m.id} className="hover:bg-slate-50/50 cursor-pointer" onClick={() => setSelected(m.id)}>
                <td className={`${tdCls} text-slate-400`}>{m.date}</td>
                <td className={tdCls}>{m.time}</td>
                <td className={tdCls}><span className="font-medium">{m.topic}</span></td>
                <td className={`${tdCls} text-slate-400`}>{m.location}</td>
                <td className={tdCls}><AvatarGroup userIds={m.participants} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {meetings.length === 0 && <div className="py-12 text-center text-sm text-slate-400">No hay reuniones programadas para este proyecto.</div>}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Programar reunión">
        <MeetingWizard projectId={projectId} onClose={() => setShowModal(false)} />
      </Modal>
    </div>
  );
}

// --- TAB VISITAS ---
function TabVisitas({ visits, projectId }: { visits: any[]; projectId: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const { state } = useData();
  const access = useAccess();
  const users = state.users;
  const visit = visits.find((v: any) => v.id === selected);
  const canCreate = access.hasPermission("VISIT_CREATE") && access.canManageProject(projectId);

  if (selected && visit) {
    return (
      <div>
        <button onClick={() => setSelected(null)} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Visitas
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="bg-white rounded-xl border border-slate-100 p-5 mb-5">
              <h3 className="font-semibold text-slate-700 mb-3">Información de la visita</h3>
              <dl className="space-y-2 text-sm">
                {[["Fecha",visit.date],["Lugar",visit.location],["Objetivo",visit.objective],["Responsable",users.find((u: any)=>u.id===visit.responsible)?.name]].map(([k,v])=>(
                  <div key={k as string} className="flex gap-3"><dt className="text-slate-400 w-24 shrink-0 text-xs">{k}</dt><dd className="text-slate-700 font-medium text-sm">{v as string}</dd></div>
                ))}
              </dl>
            </div>
            <div className="bg-white rounded-xl border border-slate-100 p-5">
              <h3 className="font-semibold text-slate-700 mb-2 text-sm">Observaciones</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{visit.observations}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-700 text-sm">Fotografías ({visit.photos})</h3>
              <Button size="sm">Agregar fotos</Button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {Array.from({length: visit.photos}).map((_,idx) => (
                <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-slate-100 hover:opacity-90 transition-opacity cursor-pointer"
                  style={{ backgroundImage: `url(https://images.unsplash.com/photo-${["1504307651254-35680f356dfd","1590859808308-3d2d9c515b1a","1503387762-592deb58ef4e","1541888946425-d81bb19240f5","1556909114-f6e7ad7d3136","1517581177682-a085bb7ffb38","1469571486292-0ba58a3f068b","1531496730074-83b2ff8e8c44","1523413555510-a5d958f01b3c","1543674892-7d64994d60e1","1558618666-fcd25c85cd64","1504307651254-35680f356dfd"][idx%12]}?w=150&h=150&fit=crop&auto=format)`, backgroundSize:"cover", backgroundPosition:"center" }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-slate-700">Visitas de campo</h3>
        {canCreate && <Button size="sm" onClick={() => setShowModal(true)}>Registrar visita</Button>}
      </div>
      <div className="space-y-3">
        {visits.map((v: any) => (
          <div key={v.id} onClick={() => setSelected(v.id)} className="bg-white rounded-xl border border-slate-100 p-5 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium text-slate-800 mb-1">{v.location}</p>
                <p className="text-sm text-slate-500 mb-2">{v.objective}</p>
                <div className="flex gap-4 text-xs text-slate-400">
                  <span>{v.date}</span><span>{v.photos} fotografías</span><span>{users.find((u)=>u.id===v.responsible)?.name}</span>
                </div>
              </div>
              <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </div>
          </div>
        ))}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Registrar visita de campo">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setShowModal(false); }}>
          {["Lugar","Objetivo"].map((l) => <div key={l}><label className="block text-sm font-medium text-slate-700 mb-1.5">{l}</label><input className={inputCls} /></div>)}
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha</label><input type="date" className={inputCls} /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Observaciones</label><textarea rows={3} className={inputCls} /></div>
          <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button><Button type="submit">Registrar</Button></div>
        </form>
      </Modal>
    </div>
  );
}

// --- TAB CORREOS ---
function TabCorreos({ emails }: { emails: any[] }) {
  const [showModal, setShowModal] = useState(false);
  const access = useAccess();
  const canRegister = access.hasPermission("EMAIL_REGISTER");
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-slate-700">Correos y documentación recibida</h3>
        {canRegister && <Button size="sm" onClick={() => setShowModal(true)}>Registrar correo</Button>}
      </div>
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50"><tr>{["Remitente","Destinatario","Asunto","Fecha","Descripción"].map((h) => <th key={h} className={thCls}>{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-50">
            {emails.map((e: any) => (
              <tr key={e.id} className="hover:bg-slate-50/50">
                <td className={tdCls}><span className="font-medium">{e.sender}</span></td>
                <td className={`${tdCls} text-slate-400`}>{e.recipient}</td>
                <td className={tdCls}>{e.subject}</td>
                <td className={`${tdCls} text-slate-400`}>{e.date}</td>
                <td className={tdCls}><span className="line-clamp-1 text-slate-400">{e.description}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Registrar correo">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setShowModal(false); }}>
          {["Remitente","Destinatario","Asunto"].map((l) => <div key={l}><label className="block text-sm font-medium text-slate-700 mb-1.5">{l}</label><input className={inputCls} /></div>)}
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha</label><input type="date" className={inputCls} /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label><textarea rows={3} className={inputCls} /></div>
          <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button><Button type="submit">Registrar</Button></div>
        </form>
      </Modal>
    </div>
  );
}

function NewTaskWizard({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const { validate, getFieldError, fieldCls } = useWizardValidation();
  const { state, saveTask } = useData();
  const access = useAccess();
  const users = state.users;
  const project = state.projects.find((p) => p.id === projectId);
  const assignable = users.filter(
    (u) => project && (u.id === project.manager || project.members.includes(u.id))
  );
  const [form, setForm] = useState({
    title: "",
    description: "",
    assignee: assignable[0]?.id || "",
    priority: "medium",
    startDate: "",
    dueDate: "",
    comment: "",
  });

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  function handleFinish() {
    if (!validate(form, {
      title: { required: true, label: "Título de la tarea" },
      assignee: { required: true, label: "Responsable" },
    })) return;
    if (!access.userId) return;
    const today = new Date().toISOString().slice(0, 10);
    const firstComment = form.comment.trim();
    saveTask({
      id: newId("t"),
      project: projectId,
      title: form.title.trim(),
      description: form.description.trim(),
      assignee: form.assignee,
      priority: form.priority as Task["priority"],
      status: "assigned",
      startDate: form.startDate || today,
      dueDate: form.dueDate,
      comments: firstComment
        ? [{ id: newId("c"), userId: access.userId, text: firstComment, date: today }]
        : [],
      attachments: [],
      history: [{
        id: newId("h"),
        taskId: "",
        userId: access.userId,
        type: "created" as const,
        to: form.assignee,
        text: firstComment || undefined,
        date: today,
      }],
      createdBy: access.userId,
    }, access.userId);
    onClose();
  }

  return (
    <WizardModal
      isOpen
      onClose={onClose}
      title="Crear tarea"
      steps={[
        { label: "Información básica" },
        { label: "Responsable y prioridad" },
        { label: "Fechas e instrucciones" },
      ]}
      currentStep={step}
      onStepChange={setStep}
      onFinish={handleFinish}
      finishLabel="Crear tarea"
    >
      {step === 0 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Título <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Nombre de la tarea"
              className={fieldCls("title")}
            />
            {getFieldError("title") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("title")}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Describe brevemente el alcance y objetivo..."
              className={fieldCls("description")}
            />
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Responsable</label>
            <div className="space-y-2">
              {assignable.length === 0 && (
                <p className="text-xs text-slate-400">Este proyecto no tiene miembros asignados.</p>
              )}
              {assignable.map((u) => (
                <label
                  key={u.id}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border-2 transition-all ${
                    form.assignee === u.id
                      ? "border-sky-200 bg-sky-50"
                      : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="assignee"
                    checked={form.assignee === u.id}
                    onChange={() => set("assignee", u.id)}
                    className="accent-sky-500"
                  />
                  <div className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center" style={{ background: u.color }}>{u.avatar}</div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700">{u.name}</p>
                    <p className="text-xs text-slate-400">{u.role}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Prioridad</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "high", label: "Alta", color: "text-orange-600 bg-orange-50 border-orange-200" },
                { value: "medium", label: "Media", color: "text-sky-600 bg-sky-50 border-sky-200" },
                { value: "low", label: "Baja", color: "text-slate-600 bg-slate-50 border-slate-200" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => set("priority", opt.value)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${
                    form.priority === opt.value
                      ? `${opt.color} ring-1 ring-current/20`
                      : "border-slate-100 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha inicio</label>
              <input type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} className={fieldCls("startDate")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha límite</label>
              <input type="date" value={form.dueDate} onChange={(e) => set("dueDate", e.target.value)} className={fieldCls("dueDate")} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Primer comentario (instrucciones)</label>
            <textarea
              rows={4}
              value={form.comment}
              onChange={(e) => set("comment", e.target.value)}
              placeholder="Instrucciones o comentarios adicionales. Se publicará como primer comentario de la conversación..."
              className={fieldCls("comment")}
            />
          </div>
        </div>
      )}
    </WizardModal>
  );
}

function MeetingWizard({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const { validate, getFieldError, fieldCls } = useWizardValidation();
  const { state, saveMeeting } = useData();
  const access = useAccess();
  const users = state.users;
  const [form, setForm] = useState({
    topic: "",
    location: "",
    date: "",
    time: "",
    participants: [] as string[],
  });

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  function toggleParticipant(id: string) {
    setForm((prev) => ({
      ...prev,
      participants: prev.participants.includes(id)
        ? prev.participants.filter((u) => u !== id)
        : [...prev.participants, id],
    }));
  }

  function handleFinish() {
    if (!validate(
      { ...form, participants: form.participants.length ? "ok" : "" },
      {
        topic: { required: true, label: "Tema de la reunión" },
        date: { required: true, label: "Fecha" },
        participants: { required: true, label: "Al menos un participante" },
      }
    )) return;
    if (!access.userId) return;
    saveMeeting({
      id: newId("m"),
      project: projectId,
      date: form.date,
      time: form.time,
      topic: form.topic.trim(),
      location: form.location.trim(),
      participants: form.participants,
      type: "meeting",
      files: [],
    });
    onClose();
  }

  return (
    <WizardModal
      isOpen
      onClose={onClose}
      title="Programar reunión"
      steps={[
        { label: "Tema y lugar" },
        { label: "Fecha y hora" },
        { label: "Participantes" },
      ]}
      currentStep={step}
      onStepChange={setStep}
      onFinish={handleFinish}
      finishLabel="Programar reunión"
    >
      {step === 0 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Tema <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.topic}
              onChange={(e) => set("topic", e.target.value)}
              placeholder="Tema de la reunión"
              className={fieldCls("topic")}
            />
            {getFieldError("topic") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("topic")}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Lugar</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
              placeholder="Ej: Sala de reuniones / Zoom"
              className={fieldCls("location")}
            />
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha</label>
              <input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} className={fieldCls("date")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Hora</label>
              <input type="time" value={form.time} onChange={(e) => set("time", e.target.value)} className={fieldCls("time")} />
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Participantes</label>
            <div className="space-y-2 max-h-[240px] overflow-y-auto">
              {users.map((u) => (
                <label
                  key={u.id}
                  className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer border transition-colors ${
                    form.participants.includes(u.id)
                      ? "border-sky-200 bg-sky-50"
                      : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <input type="checkbox" checked={form.participants.includes(u.id)} onChange={() => toggleParticipant(u.id)} className="accent-sky-500" />
                  <div className="w-6 h-6 rounded-full text-white text-[9px] font-bold flex items-center justify-center" style={{ background: u.color }}>{u.avatar}</div>
                  <span className="text-sm text-slate-700">{u.name}</span>
                  <span className="text-xs text-slate-400 ml-auto">{u.role}</span>
                </label>
              ))}
            </div>
            {form.participants.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {form.participants.map((id) => {
                  const u = users.find((u) => u.id === id)!;
                  return (
                    <span key={id} className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium text-white" style={{ background: u.color }}>
                      {u.avatar} {u.name.split(" ")[0]}
                      <button type="button" onClick={() => toggleParticipant(id)} className="opacity-70 hover:opacity-100">×</button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </WizardModal>
  );
}
