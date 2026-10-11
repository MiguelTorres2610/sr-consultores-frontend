import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Badge from "@/features/system/components/ui/Badge";
import Button from "@/features/system/components/ui/Button";
import Modal from "@/features/system/components/ui/Modal";
import WizardModal from "@/features/system/components/ui/WizardModal";
import TimeBar, { calcTimeProgress } from "@/features/system/components/ui/TimeBar";
import { useWizardValidation } from "@/features/system/components/ui/useWizardValidation";
import { useData } from "@/features/system/context/DataContext";
import { useAccess } from "@/features/system/security/useAccess";
import { newId } from "@/features/system/services/repository";
import type { Project } from "@/features/system/data/types";

const fadeUp = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.3 } },
});

const inputCls = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400";

export default function Projects() {
  const navigate = useNavigate();
  const access = useAccess();
  const { state, saveProject } = useData();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Project | null>(null);

  // Solo proyectos a los que el usuario tiene acceso (responsable o participante)
  const projectList = access.projects;
  const canCreate = access.hasPermission("PROJECT_CREATE");

  const filtered = projectList.filter((p) => {
    const matchStatus = filter === "all" || p.status === filter;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  function handleEdit(p: Project, e: React.MouseEvent) {
    e.stopPropagation();
    setEditTarget({ ...p });
  }

  function handleSaveEdit() {
    if (!editTarget) return;
    saveProject(editTarget);
    setEditTarget(null);
  }

  const filterLabels: Record<string, string> = { all: "Todos", active: "Activo", in_progress: "En progreso", completed: "Finalizado" };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Proyectos</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {projectList.length} proyecto{projectList.length === 1 ? "" : "s"} con acceso para ti
          </p>
        </div>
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
          {canCreate && (
            <Button
              size="sm"
              icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
              onClick={() => setShowModal(true)}
            >
              Nuevo proyecto
            </Button>
          )}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl mb-4">📁</div>
          <p className="font-semibold text-slate-700 mb-1">No se encontraron proyectos</p>
          <p className="text-sm text-slate-400 mb-4">
            {canCreate ? "Intenta cambiar los filtros o crear un nuevo proyecto." : "No tienes proyectos con este filtro."}
          </p>
          {canCreate && <Button size="sm" onClick={() => setShowModal(true)}>Nuevo proyecto</Button>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((project, i) => {
            const manager = state.users.find((u) => u.id === project.manager);
            const isManager = project.manager === access.userId;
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
                    {isManager && (
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Responsable
                      </span>
                    )}
                    <Badge status={project.status} />
                    {access.hasPermission("PROJECT_EDIT") && access.canManageProject(project.id) && (
                      <button
                        onClick={(e) => handleEdit(project, e)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:text-sky-500 hover:bg-sky-50 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                    )}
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
                    <span>{project.members.length} participantes</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* New project modal */}
      {showModal && (
        <ProjectWizard onClose={() => setShowModal(false)} />
      )}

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
              <select value={editTarget.status} onChange={(e) => setEditTarget({ ...editTarget, status: e.target.value as Project["status"] })} className={inputCls}>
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

function ProjectWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const { validate, getFieldError, fieldCls } = useWizardValidation();
  const { state, saveProject } = useData();
  const access = useAccess();
  const users = state.users;

  const managerOptions = users.filter((u) => {
    const key = state.roles.find((r) => r.id === u.roleId)?.key;
    return key === "GERENCIA" || key === "GERENCIA_ADM";
  });
  const defaultManager = managerOptions.find((u) => u.id === access.userId)?.id || managerOptions[0]?.id || users[0]?.id || "";

  const [form, setForm] = useState({
    name: "",
    description: "",
    status: "active",
    startDate: "",
    endDate: "",
    manager: defaultManager,
    members: [defaultManager],
  });

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  function toggleMember(id: string) {
    setForm((prev) => ({
      ...prev,
      members: prev.members.includes(id) ? prev.members.filter((m) => m !== id) : [...prev.members, id],
    }));
  }

  function handleFinish() {
    if (!validate(form, {
      name: { required: true, label: "Nombre del proyecto" },
      startDate: { required: true, label: "Fecha de inicio" },
      endDate: { required: true, label: "Fecha de finalización" },
      manager: { required: true, label: "Responsable del proyecto" },
    })) return;

    const palette = ["#0EA5E9", "#16A34A", "#F59E0B", "#8B5CF6", "#EC4899", "#64748B"];
    const members = Array.from(new Set([form.manager, ...form.members]));
    saveProject({
      id: newId("p"),
      name: form.name,
      description: form.description,
      status: form.status as Project["status"],
      startDate: form.startDate,
      endDate: form.endDate,
      progress: 0,
      manager: form.manager,
      members,
      tasks: 0,
      tasksCompleted: 0,
      color: palette[state.projects.length % palette.length],
    });
    onClose();
  }

  return (
    <WizardModal
      isOpen
      onClose={onClose}
      title="Nuevo proyecto"
      steps={[
        { label: "Información básica" },
        { label: "Fechas y estado" },
        { label: "Responsable y equipo" },
      ]}
      currentStep={step}
      onStepChange={setStep}
      onFinish={handleFinish}
      finishLabel="Crear proyecto"
    >
      {step === 0 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Nombre del proyecto <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Ej: Supervisión de Obra Civil"
              className={fieldCls("name")}
            />
            {getFieldError("name") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("name")}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Breve descripción del proyecto, alcance y objetivos principales..."
              className={fieldCls("description")}
            />
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Estado</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "active", label: "Activo", color: "bg-green-50 border-green-200 text-green-700" },
                { value: "in_progress", label: "En progreso", color: "bg-sky-50 border-sky-200 text-sky-700" },
                { value: "completed", label: "Finalizado", color: "bg-slate-50 border-slate-200 text-slate-600" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => set("status", opt.value)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${
                    form.status === opt.value
                      ? `${opt.color} border-current ring-1 ring-current/20`
                      : "border-slate-100 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Fecha de inicio <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => set("startDate", e.target.value)}
                className={fieldCls("startDate")}
              />
              {getFieldError("startDate") && (
                <p className="text-xs text-red-500 mt-1">{getFieldError("startDate")}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Fecha de finalización <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => set("endDate", e.target.value)}
                className={fieldCls("endDate")}
              />
              {getFieldError("endDate") && (
                <p className="text-xs text-red-500 mt-1">{getFieldError("endDate")}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Responsable del proyecto <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-slate-400 mb-2">Usuarios con rol Gerente General.</p>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {managerOptions.map((u) => (
                <label
                  key={u.id}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border-2 transition-all ${
                    form.manager === u.id
                      ? "border-sky-200 bg-sky-50"
                      : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="manager"
                    checked={form.manager === u.id}
                    onChange={() => {
                      setForm((prev) => ({
                        ...prev,
                        manager: u.id,
                        members: prev.members.includes(u.id) ? prev.members : [...prev.members, u.id],
                      }));
                    }}
                    className="accent-sky-500"
                  />
                  <div className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center" style={{ background: u.color }}>
                    {u.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700">{u.name}</p>
                    <p className="text-xs text-slate-400">{u.role}</p>
                  </div>
                </label>
              ))}
            </div>
            {getFieldError("manager") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("manager")}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Participantes con acceso al proyecto</label>
            <div className="space-y-1.5 max-h-44 overflow-y-auto">
              {users.map((u) => (
                <label
                  key={u.id}
                  className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer border transition-colors ${
                    form.members.includes(u.id)
                      ? "border-sky-200 bg-sky-50"
                      : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.members.includes(u.id)}
                    onChange={() => toggleMember(u.id)}
                    className="accent-sky-500"
                    disabled={u.id === form.manager}
                  />
                  <div className="w-6 h-6 rounded-full text-white text-[9px] font-bold flex items-center justify-center shrink-0" style={{ background: u.color }}>{u.avatar}</div>
                  <span className="text-sm text-slate-700 flex-1">{u.name}</span>
                  <span className="text-xs text-slate-400">{u.role}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              Solo los usuarios incluidos aquí podrán ver este proyecto.
            </p>
          </div>
        </div>
      )}
    </WizardModal>
  );
}
