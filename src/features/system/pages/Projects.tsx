import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Badge from "@/features/system/components/ui/Badge";
import Button from "@/features/system/components/ui/Button";
import Modal from "@/features/system/components/ui/Modal";
import TimeBar, { calcTimeProgress } from "@/features/system/components/ui/TimeBar";
import { projects as initialProjects, users } from "@/features/system/data/mockData";

const fadeUp = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.3 } },
});

const inputCls = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400";

export default function Projects() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<typeof initialProjects[0] | null>(null);
  const [projectList, setProjectList] = useState(initialProjects);

  const filtered = projectList.filter((p) => {
    const matchStatus = filter === "all" || p.status === filter;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  function handleEdit(p: typeof initialProjects[0], e: React.MouseEvent) {
    e.stopPropagation();
    setEditTarget({ ...p });
  }

  function handleSaveEdit() {
    if (!editTarget) return;
    setProjectList((prev) => prev.map((p) => p.id === editTarget.id ? editTarget : p));
    setEditTarget(null);
  }

  const filterLabels: Record<string, string> = { all: "Todos", active: "Activo", in_progress: "En progreso", completed: "Finalizado" };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {["all", "active", "in_progress", "completed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === f ? "bg-sky-500 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {filterLabels[f]}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar proyecto..."
              className="pl-8 pr-4 py-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400 w-52"
            />
          </div>
          <Button
            size="sm"
            icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
            onClick={() => setShowModal(true)}
          >
            Nuevo proyecto
          </Button>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl mb-4">📁</div>
          <p className="font-semibold text-slate-700 mb-1">No se encontraron proyectos</p>
          <p className="text-sm text-slate-400 mb-4">Intenta cambiar los filtros o crear un nuevo proyecto.</p>
          <Button size="sm" onClick={() => setShowModal(true)}>Nuevo proyecto</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((project, i) => {
            const manager = users.find((u) => u.id === project.manager);
            const { label, color, isOverdue } = calcTimeProgress(project.startDate, project.endDate, project.status === "completed");
            return (
              <motion.div
                key={project.id}
                {...fadeUp(i)}
                onClick={() => navigate("/app/projects/" + project.id)}
                className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm hover:shadow-md hover:border-slate-200 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: project.color }} />
                  <div className="flex items-center gap-2">
                    <Badge status={project.status} />
                    <button
                      onClick={(e) => handleEdit(project, e)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:text-sky-500 hover:bg-sky-50 transition-colors"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                  </div>
                </div>
                <h3 className="font-semibold text-slate-800 text-sm leading-snug mb-1 group-hover:text-sky-600 transition-colors">{project.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4 line-clamp-2">{project.description}</p>

                {/* Time-based progress */}
                <TimeBar startDate={project.startDate} endDate={project.endDate} completed={project.status === "completed"} />

                <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-50">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full text-white text-[9px] font-bold flex items-center justify-center" style={{ background: manager?.color }}>
                      {manager?.avatar}
                    </div>
                    <span className="text-xs text-slate-400">{manager?.name.split(" ")[0]}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>{project.tasksCompleted}/{project.tasks} tareas</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* New project modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nuevo proyecto">
        <ProjectForm onClose={() => setShowModal(false)} />
      </Modal>

      {/* Edit project modal */}
      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Editar proyecto">
        {editTarget && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleSaveEdit(); }}>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Nombre del proyecto <span className="text-red-500">*</span></label>
              <input value={editTarget.name} onChange={(e) => setEditTarget({ ...editTarget, name: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label>
              <textarea rows={3} value={editTarget.description} onChange={(e) => setEditTarget({ ...editTarget, description: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Estado</label>
              <select value={editTarget.status} onChange={(e) => setEditTarget({ ...editTarget, status: e.target.value })} className={inputCls}>
                <option value="active">Activo</option>
                <option value="in_progress">En progreso</option>
                <option value="completed">Finalizado</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha de inicio</label>
                <input type="date" value={editTarget.startDate} onChange={(e) => setEditTarget({ ...editTarget, startDate: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha estimada de finalización</label>
                <input type="date" value={editTarget.endDate} onChange={(e) => setEditTarget({ ...editTarget, endDate: e.target.value })} className={inputCls} />
                {editTarget.endDate && (
                  <p className="text-xs text-sky-500 mt-1">
                    {calcTimeProgress(editTarget.startDate, editTarget.endDate, editTarget.status === "completed").label}
                  </p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setEditTarget(null)}>Cancelar</Button>
              <Button type="submit">Guardar cambios</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

function ProjectForm({ onClose }: { onClose: () => void }) {
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onClose(); }}>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Nombre del proyecto <span className="text-red-500">*</span></label>
        <input type="text" placeholder="Ej: Supervisión de Obra Civil" className={inputCls} />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label>
        <textarea rows={3} placeholder="Descripción del proyecto..." className={inputCls} />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Estado</label>
        <select className={inputCls}>
          <option value="active">Activo</option>
          <option value="in_progress">En progreso</option>
          <option value="completed">Finalizado</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha de inicio <span className="text-red-500">*</span></label>
          <input type="date" className={inputCls} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha estimada de finalización <span className="text-red-500">*</span></label>
          <input type="date" className={inputCls} />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Responsable</label>
        <select className={inputCls}>
          {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button type="submit">Crear proyecto</Button>
      </div>
    </form>
  );
}
