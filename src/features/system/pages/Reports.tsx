import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import Badge from "@/features/system/components/ui/Badge";
import Button from "@/features/system/components/ui/Button";
import Avatar from "@/features/system/components/ui/Avatar";
import Modal from "@/features/system/components/ui/Modal";
import {
  listReports,
  getReport,
  createReport,
  sendToReview,
  approveReport,
  createReview,
  attendReview,
  createReportVersion,
  type Report,
  type ReportVersion,
  type ReportReview,
} from "@/features/system/services/reports";
import { getCurrentUser } from "@/features/system/services/auth";

const thCls = "px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider";
const tdCls = "px-4 py-3 text-sm text-slate-700";
const inputCls = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400";

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterProject, setFilterProject] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selected, setSelected] = useState<Report | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState<"enviar-revision" | "aprobar" | "crear-version" | "atender-revision" | null>(null);
  const [actionReportId, setActionReportId] = useState<number | null>(null);
  const [actionReviewId, setActionReviewId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newProjectId, setNewProjectId] = useState<number | null>(null);
  const [newResponsableId, setNewResponsableId] = useState<number | null>(null);
  const [newVersionNumber, setNewVersionNumber] = useState("");
  const [newVersionComments, setNewVersionComments] = useState("");
  const [reviewObservations, setReviewObservations] = useState("");
  const [reportData, setReportData] = useState<(Report & { versiones: ReportVersion[]; revisiones: ReportReview[] }) | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<Error | null>(null);

  const user = getCurrentUser();
  const isAdmin = user?.role === "Administrador";
  const isGerente = user?.role === "Gerente de Proyecto";
  const canApprove = isAdmin;
  const canReview = isAdmin || isGerente;
  const canCreate = isAdmin || isGerente;

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listReports({ proyectoId: filterProject === "all" ? undefined : Number(filterProject), status: filterStatus === "all" ? undefined : filterStatus });
      setReports(data);
    } catch (err) {
      console.error("Error cargando informes:", err);
    } finally {
      setLoading(false);
    }
  }, [filterProject, filterStatus]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  useEffect(() => {
    if (selected) {
      const loadReport = async () => {
        setReportLoading(true);
        setReportError(null);
        try {
          const data = await getReport(selected.id);
          setReportData(data);
        } catch (err) {
          console.error("Error cargando detalle:", err);
          setReportError(err as Error);
          setReportData(null);
        } finally {
          setReportLoading(false);
        }
      };
      loadReport();
    } else {
      setReportData(null);
      setReportError(null);
    }
  }, [selected]);

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newProjectId || !newResponsableId) return;
    try {
      await createReport({ nombre: newTitle, proyectoId: newProjectId, responsableId: newResponsableId });
      setShowModal(false);
      setNewTitle("");
      setNewProjectId(null);
      setNewResponsableId(null);
      await loadReports();
    } catch (err) {
      console.error("Error creando informe:", err);
      alert("No se pudo crear el informe.");
    }
  };

  const handleSendToReview = async () => {
    if (!actionReportId) return;
    try {
      await sendToReview(actionReportId);
      setShowActionModal(false);
      setActionReportId(null);
      setActionType(null);
      await loadReports();
    } catch (err) {
      console.error("Error enviando a revisión:", err);
      alert("No se pudo enviar a revisión.");
    }
  };

  const handleApprove = async () => {
    if (!actionReportId) return;
    try {
      await approveReport(actionReportId);
      setShowActionModal(false);
      setActionReportId(null);
      setActionType(null);
      await loadReports();
    } catch (err) {
      console.error("Error aprobando:", err);
      alert("No se pudo aprobar el informe.");
    }
  };

  const handleCreateVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionReportId || !newVersionNumber) return;
    try {
      await createReportVersion({
        informeId: actionReportId,
        numeroVersion: newVersionNumber,
        comentarios: newVersionComments || undefined,
        autorId: Number(user?.id) || 0,
      });
      setShowActionModal(false);
      setActionReportId(null);
      setActionType(null);
      setNewVersionNumber("");
      setNewVersionComments("");
      await loadReports();
    } catch (err) {
      console.error("Error creando versión:", err);
      alert("No se pudo crear la versión.");
    }
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionReportId) return;
    try {
      await createReview({
        informeId: actionReportId,
        observaciones: reviewObservations || undefined,
        status: "pendiente",
      });
      setShowActionModal(false);
      setActionReportId(null);
      setActionType(null);
      setReviewObservations("");
      await loadReports();
    } catch (err) {
      console.error("Error creando revisión:", err);
      alert("No se pudo crear la revisión.");
    }
  };

  const handleAttendReview = async () => {
    if (!actionReviewId) return;
    try {
      await attendReview(actionReviewId);
      setShowActionModal(false);
      setActionReviewId(null);
      setActionType(null);
      await loadReports();
    } catch (err) {
      console.error("Error atendiendo revisión:", err);
      alert("No se pudo atender la revisión.");
    }
  };

  const filtered = reports.filter((r) => {
    const ms = filterStatus === "all" || r.status === filterStatus;
    return ms;
  });

  if (selected && reportLoading) {
    return <div className="p-6">Cargando informe...</div>;
  }

  if (selected && reportError) {
    return <div className="p-6">Error cargando el informe.</div>;
  }

  if (selected && reportData) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <button onClick={() => setSelected(null)} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Informes
        </button>
        <div className="bg-white rounded-xl border border-slate-100 p-6 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-800 mb-2">{reportData.nombre}</h1>
              <div className="flex items-center gap-3">
                <Badge status={reportData.status} />
                <span className="text-xs text-slate-400">Versión {reportData.version}</span>
                <span className="text-xs text-slate-400">{reportData.versiones?.[0]?.fechaMovimiento || ""}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400 mb-1">Proyecto</p>
              <p className="text-sm font-medium text-slate-700">{reportData.proyecto?.nombre}</p>
              <div className="mt-2"><Avatar userId={String(reportData.responsable.id)} size="sm" showName /></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 mb-4 text-sm">Historial de versiones</h3>
            <div className="space-y-3">
              {reportData.versiones?.map((v) => (
                <motion.div
                  key={v.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs font-mono font-bold text-slate-700">v{v.numeroVersion}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge status={v.status} size="sm" />
                      <span className="text-xs text-slate-400">{v.fechaMovimiento}</span>
                    </div>
                    <p className="text-xs text-slate-600 mb-1">{v.comentarios || ""}</p>
                    <p className="text-[10px] text-slate-400">{v.autor?.nombre}</p>
                  </div>
                  <Button variant="secondary" size="sm">Ver versión</Button>
                </motion.div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 mb-4 text-sm">Revisiones</h3>
            <div className="space-y-4">
              {reportData.revisiones?.map((r) => (
                <div key={r.id} className="p-4 rounded-lg border border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <Avatar userId={String(r.revisorId)} size="sm" showName />
                    <Badge status={r.status} size="sm" />
                  </div>
                  <p className="text-[10px] text-slate-400 mb-2">{r.fechaRevision}</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{r.observaciones || ""}</p>
                </div>
              ))}
              {reportData.revisiones?.length === 0 && <p className="text-xs text-slate-400">Sin revisiones registradas.</p>}
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          {reportData.status === "borrador" && canReview && (
            <Button onClick={() => { setActionType("enviar-revision"); setActionReportId(selected.id); setShowActionModal(true); }}>
              Enviar a revisión
            </Button>
          )}
          {reportData.status === "en_revision" && canApprove && (
            <Button onClick={() => { setActionType("aprobar"); setActionReportId(selected.id); setShowActionModal(true); }}>
              Aprobar informe
            </Button>
          )}
          {reportData.status === "aprobado" && canCreate && (
            <Button onClick={() => { setActionType("crear-version"); setActionReportId(selected.id); setShowActionModal(true); }}>
              Nueva versión
            </Button>
          )}
          {reportData.status === "en_revision" && (
            <Button onClick={() => { setActionType("crear-version"); setActionReportId(selected.id); setShowActionModal(true); }}>
              Nueva versión
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2">
          <select value={filterProject} onChange={(e) => setFilterProject(e.target.value)} className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600">
            <option value="all">Todos los proyectos</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600">
            <option value="all">Todos los estados</option>
            <option value="borrador">Borrador</option>
            <option value="en_revision">En revisión</option>
            <option value="aprobado">Aprobado</option>
          </select>
        </div>
        {canCreate && (
          <Button size="sm" onClick={() => setShowModal(true)}>
            Nuevo informe
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-500 text-sm">Cargando informes...</div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
          <table className="w-full">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>{["Informe", "Proyecto", "Responsable", "Versión", "Estado", "Revisión", "Actualizado", ""].map((h) => <th key={h} className={thCls}>{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((r) => {
                const currentVersion = reportDataFromList(r);
                return (
                  <motion.tr
                    key={r.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className={tdCls}><span className="font-medium">{r.nombre}</span></td>
                    <td className={tdCls}><span className="text-slate-400 text-xs">{r.proyecto?.nombre}</span></td>
                    <td className={tdCls}><Avatar userId={r.responsable.id} size="xs" showName /></td>
                    <td className={`${tdCls} font-mono text-xs`}>{currentVersion}</td>
                    <td className={tdCls}><Badge status={r.status} size="sm" /></td>
                    <td className={tdCls}><Badge status={r.reviewStatus || "—"} size="sm" /></td>
                    <td className={`${tdCls} text-slate-400`}>{new Date().toLocaleDateString()}</td>
                    <td className={tdCls}><Button variant="ghost" size="sm" onClick={() => setSelected(r)}>Ver detalle</Button></td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nuevo informe">
        <form className="space-y-4" onSubmit={handleCreateReport}>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Título</label><input className={inputCls} placeholder="Nombre del informe" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} /></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Proyecto</label><select className={inputCls} value={newProjectId || ""} onChange={(e) => setNewProjectId(Number(e.target.value))}>
            <option value="">Seleccionar proyecto</option>
          </select></div>
          <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Responsable</label><select className={inputCls} value={newResponsableId || ""} onChange={(e) => setNewResponsableId(Number(e.target.value))}>
            <option value="">Seleccionar responsable</option>
          </select></div>
          <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button><Button type="submit">Crear</Button></div>
        </form>
      </Modal>

      <Modal isOpen={showActionModal} onClose={() => setShowActionModal(false)} title={actionType === "enviar-revision" ? "Enviar a revisión" : actionType === "aprobar" ? "Aprobar informe" : actionType === "crear-version" ? "Nueva versión" : "Crear revisión"}>
        {actionType === "enviar-revision" && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">¿Enviar este informe a revisión?</p>
            <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowActionModal(false)}>Cancelar</Button><Button onClick={handleSendToReview}>Enviar</Button></div>
          </div>
        )}
        {actionType === "aprobar" && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">¿Aprobar este informe?</p>
            <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowActionModal(false)}>Cancelar</Button><Button onClick={handleApprove}>Aprobar</Button></div>
          </div>
        )}
        {actionType === "crear-version" && (
          <form className="space-y-4" onSubmit={handleCreateVersion}>
            <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Número de versión</label><input className={inputCls} placeholder="Ej: 2.0" value={newVersionNumber} onChange={(e) => setNewVersionNumber(e.target.value)} /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Comentarios</label><textarea className={inputCls} rows={2} value={newVersionComments} onChange={(e) => setNewVersionComments(e.target.value)} /></div>
            <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowActionModal(false)}>Cancelar</Button><Button type="submit">Crear versión</Button></div>
          </form>
        )}
        {actionType === "atender-revision" && (
          <form className="space-y-4" onSubmit={handleCreateReview}>
            <div><label className="block text-sm font-medium text-slate-700 mb-1.5">Observaciones</label><textarea className={inputCls} rows={3} value={reviewObservations} onChange={(e) => setReviewObservations(e.target.value)} /></div>
            <div className="flex justify-end gap-3 pt-2"><Button variant="secondary" onClick={() => setShowActionModal(false)}>Cancelar</Button><Button type="submit">Crear revisión</Button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}

function reportDataFromList(r: Report): string {
  return r.version || "—";
}
