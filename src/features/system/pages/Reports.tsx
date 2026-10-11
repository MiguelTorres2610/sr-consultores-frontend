import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import Badge from "@/features/system/components/ui/Badge";
import Button from "@/features/system/components/ui/Button";
import Avatar from "@/features/system/components/ui/Avatar";
import Modal from "@/features/system/components/ui/Modal";
import RestrictedNotice from "@/features/system/components/access/RestrictedNotice";
import { useData } from "@/features/system/context/DataContext";
import { useAccess } from "@/features/system/security/useAccess";
import { newId } from "@/features/system/services/repository";
import type { Report, ReportVersion } from "@/features/system/data/types";

const thCls = "px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider";
const tdCls = "px-4 py-3 text-sm text-slate-700";
const inputCls = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400";

export default function Reports() {
  const { state, update } = useData();
  const access = useAccess();

  const [filterProject, setFilterProject] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [viewVersion, setViewVersion] = useState<ReportVersion | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newProject, setNewProject] = useState("");
  const [newResponsible, setNewResponsible] = useState("");

  const userProjects = access.projects;
  const projectIds = new Set(userProjects.map((p) => p.id));

  // Reports belonging to accessible projects
  const accessibleReports = state.reports.filter((r) => projectIds.has(r.project));

  const filtered = accessibleReports.filter((r) => {
    const mp = filterProject === "all" || r.project === filterProject;
    const ms = filterStatus === "all" || r.status === filterStatus;
    const q = search.trim().toLowerCase();
    const mh =
      !q ||
      [r.title, state.projects.find((p) => p.id === r.project)?.name ?? "", access.userName(r.responsible)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    return mp && ms && mh;
  });

  const canCreate = access.hasPermission("REPORT_CREATE") && userProjects.some((p) => access.canManageProject(p.id));

  function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newProject) return;

    const report: Report = {
      id: newId("rep"),
      title: newTitle.trim(),
      project: newProject,
      responsible: newResponsible || access.userId || state.users[0]?.id || "",
      status: "draft",
      version: "1.0",
      updatedAt: new Date().toISOString().slice(0, 10),
      reviewStatus: "draft",
    };

    update("reports", (prev) => [report, ...prev]);
    setShowModal(false);
    setNewTitle("");
    setNewProject("");
    setNewResponsible("");
    setSelected(report.id);
  }

  if (selected) {
    const report = state.reports.find((r) => r.id === selected);
    if (!report || !projectIds.has(report.project)) {
      return (
        <RestrictedNotice
          title="Informe no disponible"
          message="No tienes acceso al proyecto al que pertenece este informe."
        />
      );
    }

    const rVersions = state.reportVersions.filter((v) => v.reportId === selected);
    const rReviews = state.reportReviews.filter((r) => r.reportId === selected);
    const project = state.projects.find((p) => p.id === report.project);

    return (
      <div className="p-6 max-w-5xl mx-auto">
        <button onClick={() => setSelected(null)} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Informes
        </button>
        <div className="bg-white rounded-xl border border-slate-100 p-6 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-800 mb-2">{report.title}</h1>
              <div className="flex items-center gap-3">
                <Badge status={report.status} />
                <span className="text-xs text-slate-400">Versión {report.version}</span>
                <span className="text-xs text-slate-400">{report.updatedAt}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400 mb-1">Proyecto</p>
              <p className="text-sm font-medium text-slate-700">{project?.name}</p>
              <div className="mt-2"><Avatar userId={report.responsible} size="sm" showName /></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 mb-4 text-sm">Historial de versiones</h3>
            <div className="space-y-3">
              {rVersions.map((v) => (
                <motion.div
                  key={v.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs font-mono font-bold text-slate-700">v{v.version}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge status={v.status} size="sm" />
                      <span className="text-xs text-slate-400">{v.date}</span>
                    </div>
                    <p className="text-xs text-slate-600 mb-1">{v.notes}</p>
                    <p className="text-[10px] text-slate-400">{access.userName(v.author)}</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => setViewVersion(v)}>Ver versión</Button>
                </motion.div>
              ))}
              {rVersions.length === 0 && <p className="text-xs text-slate-400">Versión inicial v1.0.</p>}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 mb-4 text-sm">Revisiones</h3>
            <div className="space-y-4">
              {rReviews.map((r) => (
                <div key={r.id} className="p-4 rounded-lg border border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <Avatar userId={r.reviewer} size="sm" showName />
                    <Badge status={r.status} size="sm" />
                  </div>
                  <p className="text-[10px] text-slate-400 mb-2">{r.date}</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{r.observations}</p>
                </div>
              ))}
              {rReviews.length === 0 && <p className="text-xs text-slate-400">Sin revisiones registradas.</p>}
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
                    {viewVersion.files!.map((f) => (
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
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <svg className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar informe..."
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600 w-44"
            />
          </div>
          <select value={filterProject} onChange={(e) => setFilterProject(e.target.value)} className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600">
            <option value="all">Todos los proyectos ({userProjects.length})</option>
            {userProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600">
            <option value="all">Todos los estados</option>
            <option value="draft">Borrador</option>
            <option value="review">En revisión</option>
            <option value="approved">Aprobado</option>
          </select>
        </div>
        {canCreate && (
          <Button size="sm" onClick={() => setShowModal(true)}>Nuevo informe</Button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50">
            <tr>{["Informe", "Proyecto", "Responsable", "Versión", "Estado", "Revisión", "Actualizado", ""].map((h) => <th key={h} className={thCls}>{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map((r, i) => {
              const project = state.projects.find((p) => p.id === r.project);
              return (
                <motion.tr
                  key={r.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: i * 0.04 } }}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  <td className={tdCls}><span className="font-medium">{r.title}</span></td>
                  <td className={tdCls}><span className="text-slate-400 text-xs">{project?.name}</span></td>
                  <td className={tdCls}><Avatar userId={r.responsible} size="xs" showName /></td>
                  <td className={`${tdCls} font-mono text-xs`}>v{r.version}</td>
                  <td className={tdCls}><Badge status={r.status} size="sm" /></td>
                  <td className={tdCls}><Badge status={r.reviewStatus} size="sm" /></td>
                  <td className={`${tdCls} text-slate-400`}>{r.updatedAt}</td>
                  <td className={tdCls}><Button variant="ghost" size="sm" onClick={() => setSelected(r.id)}>Ver detalle</Button></td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-400">
            No hay informes registrados con esta búsqueda o para los proyectos asignados.
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nuevo informe">
        <form className="space-y-4" onSubmit={handleCreate}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Título</label>
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className={inputCls}
              placeholder="Nombre del informe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Proyecto</label>
            <select
              required
              value={newProject}
              onChange={(e) => {
                setNewProject(e.target.value);
                const proj = state.projects.find((p) => p.id === e.target.value);
                if (proj) setNewResponsible(proj.manager);
              }}
              className={inputCls}
            >
              <option value="">Selecciona un proyecto...</option>
              {userProjects.filter((p) => access.canManageProject(p.id)).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Responsable</label>
            <select
              value={newResponsible}
              onChange={(e) => setNewResponsible(e.target.value)}
              className={inputCls}
            >
              <option value="">Selecciona...</option>
              {state.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button type="submit">Crear informe</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
