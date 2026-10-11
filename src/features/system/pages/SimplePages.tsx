import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useNavigate, useSearchParams } from "react-router-dom"
import Badge from "@/features/system/components/ui/Badge"
import Button from "@/features/system/components/ui/Button"
import Modal from "@/features/system/components/ui/Modal"
import WizardModal from "@/features/system/components/ui/WizardModal"
import Avatar, { AvatarGroup } from "@/features/system/components/ui/Avatar"
import ProgressBar from "@/features/system/components/ui/ProgressBar"
import { useWizardValidation } from "@/features/system/components/ui/useWizardValidation"
import { useAuth } from "@/features/system/context/AuthContext"
import { useData } from "@/features/system/context/DataContext"
import { useAccess } from "@/features/system/security/useAccess"
import { isOverdueTask } from "@/features/system/security/accessControl"
import AccessPanel from "@/features/system/components/access/AccessPanel"
import RestrictedNotice from "@/features/system/components/access/RestrictedNotice"
import { newId } from "@/features/system/services/repository"
import { PERMISSIONS, PERMISSION_CATEGORIES } from "@/features/system/security/permissions"
import type { User, Role, RoleKey, Minute, Meeting, Project } from "@/features/system/data/types"

const thCls =
  "px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
const tdCls = "px-4 py-3 text-sm text-slate-700"
const inputCls =
  "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400"

function SearchInput({ value, onChange, placeholder = "Buscar..." }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <svg className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
      </svg>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600 w-44"
      />
    </div>
  )
}

// ===================== LOGS =====================
export function Logs() {
  const [showModal, setShowModal] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const { state } = useData()
  const access = useAccess()

  const [filterProject, setFilterProject] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [search, setSearch] = useState("")
  const log = access.logs.find((l) => l.id === selected)

  const q = search.trim().toLowerCase()
  const filtered = access.logs.filter((l) => {
    const mp = filterProject === "all" || l.project === filterProject
    const ms = filterStatus === "all" || l.status === filterStatus
    const mh =
      !q ||
      [l.content, state.projects.find((p) => p.id === l.project)?.name ?? "", state.users.find((u) => u.id === l.user)?.name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q)
    return mp && ms && mh
  })

  if (selected && log) {
    return <LogDetailPage log={log} onBack={() => setSelected(null)} />
  }

  return (
    <PageShell
      title="Bitácoras"
      action={access.hasPermission("LOG_CREATE") ? "Crear bitácora" : ""}
      onAction={access.hasPermission("LOG_CREATE") ? () => setShowModal(true) : undefined}
      extra={
        <div className="flex items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Buscar bitácora..." />
          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600"
          >
            <option value="all">Todos los proyectos</option>
            {access.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name.split(" ").slice(0, 3).join(" ")}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600"
          >
            <option value="all">Todos los estados</option>
            <option value="generated">Generada</option>
            <option value="signed">Firmada</option>
          </select>
        </div>
      }
    >
      <div className="space-y-3">
        {filtered.map((l) => {
          const project = state.projects.find((p) => p.id === l.project)
          return (
            <div
              key={l.id}
              onClick={() => setSelected(l.id)}
              className="bg-white rounded-xl border border-slate-100 p-5 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge status={l.status} size="sm" />
                      {(l as any).reportNumber && (
                        <span className="text-xs font-mono text-slate-400">
                          {(l as any).reportNumber}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {project?.name} · {l.date}
                    </p>
                  </div>
                </div>
                <Avatar userId={l.user} size="xs" showName />
              </div>
              <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                {l.content}
              </p>
              {(l as any).location && (
                <p className="text-xs text-slate-400 mt-2">
                  📍 {(l as any).location}
                </p>
              )}
              <div className="flex items-center gap-3 mt-3">
                {(l as any).generatedDoc && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-red-600 bg-red-50 px-2 py-0.5 rounded">
                    PDF generada
                  </span>
                )}
                {(l as any).signedDoc && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-green-600 bg-green-50 px-2 py-0.5 rounded">
                    PDF firmada
                  </span>
                )}
              </div>
            </div>
          )
        })}
        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-400">
            No hay bitácoras con esta búsqueda o filtros.
          </div>
        )}
      </div>
      {showModal && (
        <LogWizard onClose={() => setShowModal(false)} />
      )}
    </PageShell>
  )
}

function LogDetailPage({ log, onBack }: { log: any; onBack: () => void }) {
  const { state } = useData()
  const [signed, setSigned] = useState(!!log.signedDoc)
  const project = state.projects.find((p) => p.id === log.project)
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors"
      >
        <svg
          className="w-3.5 h-3.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Bitácoras
      </button>
      <div className="bg-white rounded-xl border border-slate-100 p-6 mb-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="font-bold text-slate-800 text-xl mb-2">
              Bitácora de visita de campo
            </h2>
            <div className="flex items-center gap-3">
              <Badge status={signed ? "signed" : "generated"} />
              {log.reportNumber && (
                <span className="text-xs font-mono text-slate-400">
                  {log.reportNumber}
                </span>
              )}
              <span className="text-xs text-slate-400">
                {project?.name} · {log.date}
              </span>
            </div>
          </div>
        </div>
        {/* Progress flow */}
        <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl mt-4">
          <div className={`flex items-center gap-2 text-sky-600`}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold bg-sky-500">
              1
            </div>
            <span className="text-xs font-semibold">Generada</span>
          </div>
          <div className="flex-1 h-0.5 bg-slate-200 relative">
            <div
              className="absolute left-0 top-0 h-full transition-all duration-500"
              style={{ width: signed ? "100%" : "0%", background: "#16A34A" }}
            />
          </div>
          <div
            className={`flex items-center gap-2 ${
              signed ? "text-green-600" : "text-slate-400"
            }`}
          >
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                signed ? "bg-green-500" : "bg-slate-200"
              }`}
            >
              2
            </div>
            <span className="text-xs font-semibold">Firmada</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 text-sm mb-3">
              Información de la visita
            </h3>
            <dl className="space-y-2">
              {[
                ["Proyecto", project?.name],
                ["Ubicación", log.location],
                ["Reporte", log.reportNumber],
                ["Fecha", log.date],
                ["Hora inicio", log.startTime],
                ["Hora fin", log.endTime],
                ["Duración", log.duration],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-3">
                  <dt className="text-xs text-slate-400 w-28 shrink-0">{k}</dt>
                  <dd className="text-xs font-medium text-slate-700">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 text-sm mb-3">
              Detalles
            </h3>
            {[
              ["Objetivo", log.objective],
              ["Actividades", log.activities],
              ["Observaciones", log.observations],
            ].map(([k, v]) => (
              <div key={k} className="mb-3 last:mb-0">
                <p className="text-xs text-slate-400 mb-1">{k}</p>
                <p className="text-sm text-slate-700 leading-relaxed">{v}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 text-sm mb-3">
              Responsables
            </h3>
            <dl className="space-y-2">
              {[
                ["Ejecutó", log.executedBy],
                ["Revisó", log.reviewedBy],
                ["Consultor", log.consultantName],
                ["Especialidad", log.specialty],
                ["Elaborado por", log.elaboratedBy],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-3">
                  <dt className="text-xs text-slate-400 w-28 shrink-0">{k}</dt>
                  <dd className="text-xs font-medium text-slate-700">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <h3 className="font-semibold text-slate-700 text-sm mb-4">
              Documentos
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-xs font-mono font-bold text-red-600">
                  PDF
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium text-slate-700">
                    Bitácora generada
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {log.generatedDoc}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm">
                    Ver
                  </Button>
                  <Button variant="ghost" size="sm">
                    ↓
                  </Button>
                </div>
              </div>
              {signed && log.signedDoc ? (
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                  <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-xs font-mono font-bold text-green-600">
                    PDF
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-green-700">
                      Bitácora firmada
                    </p>
                    <p className="text-[10px] text-green-500">
                      {log.signedDoc}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm">
                      Ver
                    </Button>
                    <Button variant="ghost" size="sm">
                      ↓
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setSigned(true)}
                  className="w-full flex items-center gap-3 p-3 border-2 border-dashed border-slate-200 rounded-lg hover:border-sky-300 hover:bg-sky-50 transition-colors text-left"
                >
                  <svg
                    className="w-5 h-5 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                  <span className="text-xs text-slate-500 font-medium">
                    Subir bitácora firmada
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function LogWizard({ onClose }: { onClose: () => void }) {
  const { state } = useData()
  const [step, setStep] = useState(0)
  const { validate, getFieldError, fieldCls } = useWizardValidation()
  const [form, setForm] = useState({
    project: state.projects[0]?.id || "",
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
  })

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }))

  function toggleParticipant(id: string) {
    setForm((prev) => ({
      ...prev,
      participants: prev.participants.includes(id)
        ? prev.participants.filter((u) => u !== id)
        : [...prev.participants, id],
    }))
  }

  function handleFinish() {
    if (!validate(form, {
      project: { required: true, label: "Proyecto" },
      location: { required: true, label: "Ubicación" },
      date: { required: true, label: "Fecha" },
    })) return
    onClose()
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
              Proyecto <span className="text-red-500">*</span>
            </label>
            <select
              value={form.project}
              onChange={(e) => set("project", e.target.value)}
              className={fieldCls("project")}
            >
              {state.projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            {getFieldError("project") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("project")}</p>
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
              <input
                type="date"
                value={form.date}
                onChange={(e) => set("date", e.target.value)}
                className={fieldCls("date")}
              />
              {getFieldError("date") && (
                <p className="text-xs text-red-500 mt-1">{getFieldError("date")}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Número de reporte
              </label>
              <input
                value={form.reportNumber}
                onChange={(e) => set("reportNumber", e.target.value)}
                placeholder="BIT-2026-XXX"
                className={fieldCls("reportNumber")}
              />
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Hora inicio</label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => set("startTime", e.target.value)}
                className={fieldCls("startTime")}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Hora fin</label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => set("endTime", e.target.value)}
                className={fieldCls("endTime")}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Duración</label>
              <input
                value={form.duration}
                onChange={(e) => set("duration", e.target.value)}
                placeholder="Ej: 3h 30min"
                className={fieldCls("duration")}
              />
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
              <textarea
                rows={rows}
                value={(form as any)[field]}
                onChange={(e) => set(field, e.target.value)}
                placeholder={`Describe ${label.toLowerCase()}...`}
                className={fieldCls(field)}
              />
            </div>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-2">Participantes</label>
            <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
              {state.users.map((u) => (
                <label
                  key={u.id}
                  className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer border transition-colors ${
                    form.participants.includes(u.id)
                      ? "border-sky-200 bg-sky-50"
                      : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.participants.includes(u.id)}
                    onChange={() => toggleParticipant(u.id)}
                    className="accent-sky-500"
                  />
                  <div className="w-6 h-6 rounded-full text-white text-[9px] font-bold flex items-center justify-center shrink-0" style={{ background: u.color }}>{u.avatar}</div>
                  <span className="text-sm text-slate-700 flex-1">{u.name}</span>
                  <span className="text-xs text-slate-400">{u.role}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Ejecutó</label>
              <input
                value={form.executedBy}
                onChange={(e) => set("executedBy", e.target.value)}
                className={fieldCls("executedBy")}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Revisó</label>
              <input
                value={form.reviewedBy}
                onChange={(e) => set("reviewedBy", e.target.value)}
                className={fieldCls("reviewedBy")}
              />
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nombre del consultor</label>
              <input
                value={form.consultantName}
                onChange={(e) => set("consultantName", e.target.value)}
                className={fieldCls("consultantName")}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Especialidad</label>
              <input
                value={form.specialty}
                onChange={(e) => set("specialty", e.target.value)}
                className={fieldCls("specialty")}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Elaborado por</label>
            <input
              value={form.elaboratedBy}
              onChange={(e) => set("elaboratedBy", e.target.value)}
              className={fieldCls("elaboratedBy")}
            />
          </div>
          <div className="p-4 bg-sky-50 rounded-xl border border-sky-100">
            <p className="text-xs font-semibold text-sky-700 uppercase tracking-wide mb-2">Resumen</p>
            <div className="space-y-1 text-sm text-slate-700">
              <p><span className="text-slate-400">Ubicación:</span> {form.location || "—"}</p>
              <p><span className="text-slate-400">Fecha:</span> {form.date || "—"}</p>
              <p><span className="text-slate-400">Participantes:</span> {form.participants.length} seleccionados</p>
            </div>
          </div>
        </div>
      )}
    </WizardModal>
  )
}

function LogSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div>
      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3 pb-2 border-b border-slate-100">
        {title}
      </h4>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

// ===================== MINUTES =====================
export function Minutes() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { state, saveMinute } = useData()
  const access = useAccess()

  const [showModal, setShowModal] = useState(false)
  const [selectedMinute, setSelectedMinute] = useState<Minute | null>(null)
  const [search, setSearch] = useState("")

  // Handle ?open=<minuteId> from URL (e.g., notification click)
  useEffect(() => {
    const openId = searchParams.get("open")
    if (openId) {
      const minute = state.minutes.find((m) => m.id === openId)
      if (minute) {
        setSelectedMinute(minute)
        setSearchParams({}, { replace: true })
      }
    }
  }, [searchParams, state.minutes, setSearchParams])

  const userMinutes = access.minutes
  // Crear actas: basta con el permiso (Gerencia, Gerencia adm. y Archivo);
  // no requiere ser responsable del proyecto.
  const canCreateMinute = access.hasPermission("MINUTE_CREATE")

  const q = search.trim().toLowerCase()
  const filteredMinutes = userMinutes.filter(
    (m) =>
      !q ||
      [m.description, m.date, state.projects.find((p) => p.id === m.project)?.name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q),
  )

  if (selectedMinute) {
    const project = state.projects.find((p) => p.id === selectedMinute.project)
    const linkedMeeting = selectedMinute.meetingId ? state.meetings.find((m) => m.id === selectedMinute.meetingId) : null

    return (
      <div className="p-6 max-w-4xl mx-auto">
        <button onClick={() => setSelectedMinute(null)} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Volver a actas
        </button>
        <div className="bg-white rounded-xl border border-slate-100 p-6 mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-800 mb-2">Acta del {selectedMinute.date}</h1>
              <div className="flex items-center gap-3">
                <Badge status="signed" />
                {linkedMeeting && <span className="text-xs text-slate-400">Reunión: {linkedMeeting.topic}</span>}
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400 mb-1">Proyecto</p>
              <p className="text-sm font-medium text-slate-700">{project?.name}</p>
              <div className="mt-2"><Avatar userId={selectedMinute.responsible} size="sm" showName /></div>
            </div>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed mt-4 whitespace-pre-line">{selectedMinute.description}</p>
        </div>
        <AccessPanel
          resourceType="ACTA"
          resourceId={selectedMinute.id}
          projectId={selectedMinute.project}
          label={`Acta del ${selectedMinute.date}`}
        />
      </div>
    )
  }

  return (
    <PageShell
      title="Actas"
      action={canCreateMinute ? "Crear acta" : ""}
      onAction={canCreateMinute ? () => setShowModal(true) : undefined}
      extra={<SearchInput value={search} onChange={setSearch} placeholder="Buscar acta..." />}
    >
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50">
            <tr>
              {["Fecha", "Proyecto", "Responsable", "Descripción", ""].map(
                (h) => (
                  <th key={h} className={thCls}>
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredMinutes.map((m) => {
              const project = state.projects.find((p) => p.id === m.project)
              return (
                <tr
                  key={m.id}
                  className="hover:bg-slate-50/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedMinute(m)}
                >
                  <td className={`${tdCls} text-slate-400 whitespace-nowrap`}>
                    {m.date}
                  </td>
                  <td className={tdCls}>
                    <span className="text-xs">{project?.name}</span>
                  </td>
                  <td className={tdCls}>
                    <Avatar userId={m.responsible} size="xs" showName />
                  </td>
                  <td className={tdCls}>
                    <span className="line-clamp-2 text-slate-600">
                      {m.description}
                    </span>
                  </td>
                  <td className={tdCls}>
                    <Button variant="ghost" size="sm">
                      Ver
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {filteredMinutes.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-400">
            No hay actas con esta búsqueda para tus proyectos.
          </div>
        )}
      </div>
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Crear acta"
      >
        <MinuteCreateWizard
          onClose={() => setShowModal(false)}
          onCreated={(newMinute) => {
            setSelectedMinute(newMinute)
          }}
        />
      </Modal>
    </PageShell>
  )
}

function MinuteCreateWizard({ onClose, onCreated }: { onClose: () => void; onCreated: (minute: Minute) => void }) {
  const [step, setStep] = useState(0)
  const { validate, getFieldError, fieldCls } = useWizardValidation()
  const { state, saveMinute } = useData()
  const access = useAccess()

  // Cualquier proyecto visible sirve para crear el acta (Gerencia, Gerencia
  // adm. y Archivo ven todos; el especialista solo los suyos).
  const defaultProject = access.projects[0]?.id || ""

  const [form, setForm] = useState({
    project: defaultProject,
    date: new Date().toISOString().slice(0, 10),
    meetingId: "",
    description: "",
  })

  const projectMeetings = state.meetings.filter((m) => m.project === form.project)

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }))

  function handleFinish() {
    if (
      !validate(
        { ...form, meetingId: form.meetingId || "none" },
        {
          project: { required: true, label: "Proyecto" },
          date: { required: true, label: "Fecha" },
          description: { required: true, label: "Descripción" },
        }
      )
    )
      return

    const minute: Minute = {
      id: newId("mi"),
      project: form.project,
      date: form.date,
      responsible: access.userId || state.users[0]?.id || "",
      description: form.description.trim(),
      meetingId: form.meetingId || undefined,
    }
    saveMinute(minute)
    onCreated(minute)
    onClose()
  }

  return (
    <WizardModal
      isOpen
      onClose={onClose}
      title="Crear acta"
      steps={[
        { label: "Proyecto y fecha" },
        { label: "Reunión vinculada (opcional)" },
        { label: "Descripción" },
      ]}
      currentStep={step}
      onStepChange={setStep}
      onFinish={handleFinish}
      finishLabel="Crear acta"
    >
      {step === 0 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Proyecto <span className="text-red-500">*</span>
            </label>
            <select
              value={form.project}
              onChange={(e) => set("project", e.target.value)}
              className={fieldCls("project")}
            >
              {access.projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            {getFieldError("project") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("project")}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Fecha <span className="text-red-500">*</span></label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
              className={fieldCls("date")}
            />
            {getFieldError("date") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("date")}</p>
            )}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Reunión vinculada (opcional)</label>
            <select
              value={form.meetingId}
              onChange={(e) => set("meetingId", e.target.value)}
              className={inputCls}
            >
              <option value="">Sin reunión vinculada</option>
              {projectMeetings.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.date} · {m.topic}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción / Acuerdos <span className="text-red-500">*</span></label>
            <textarea
              rows={6}
              required
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Resumen de acuerdos, compromisos y puntos tratados..."
              className={fieldCls("description")}
            />
            {getFieldError("description") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("description")}</p>
            )}
          </div>
        </div>
      )}
    </WizardModal>
  )
}

// ===================== EMAILS =====================
export function Emails() {
  const { state } = useData()
  const access = useAccess()

  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState("")

  const q = search.trim().toLowerCase()
  const filtered = access.emails.filter(
    (e) =>
      !q ||
      [e.sender, e.recipient, e.subject, state.projects.find((p) => p.id === e.project)?.name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q),
  )

  return (
    <PageShell
      title="Correos y documentación recibida"
      action={access.hasPermission("EMAIL_REGISTER") ? "Registrar correo" : ""}
      onAction={access.hasPermission("EMAIL_REGISTER") ? () => setShowModal(true) : undefined}
      extra={<SearchInput value={search} onChange={setSearch} placeholder="Buscar correo..." />}
    >
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50">
            <tr>
              {["Remitente", "Destinatario", "Asunto", "Proyecto", "Fecha"].map(
                (h) => (
                  <th key={h} className={thCls}>
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map((e) => {
              const project = state.projects.find((p) => p.id === e.project)
              return (
                <tr
                  key={e.id}
                  className="hover:bg-slate-50/50 cursor-pointer transition-colors"
                >
                  <td className={tdCls}>
                    <span className="font-medium">{e.sender}</span>
                  </td>
                  <td className={`${tdCls} text-slate-400`}>{e.recipient}</td>
                  <td className={tdCls}>{e.subject}</td>
                  <td className={tdCls}>
                    <span className="text-xs text-slate-400">
                      {project?.name}
                    </span>
                  </td>
                  <td className={`${tdCls} text-slate-400`}>{e.date}</td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-slate-400">
                  No hay correos con esta búsqueda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Registrar correo"
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            setShowModal(false)
          }}
        >
          {["Remitente", "Destinatario", "Asunto"].map((l) => (
            <div key={l}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {l}
              </label>
              <input className={inputCls} />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Proyecto
            </label>
            <select className={inputCls}>
              {access.projects.map((p) => (
                <option key={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Fecha
            </label>
            <input type="date" className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Descripción
            </label>
            <textarea rows={3} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Adjunto (opcional)
            </label>
            <input
              type="file"
              className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-sky-50 file:text-sky-600"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button type="submit">Registrar</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  )
}

// ===================== FILES =====================
const FILE_TYPES_FILTER = [
  "Todos",
  "PDF",
  "DOCX",
  "XLSX",
  "DWG",
  "JPG",
  "PNG",
  "Otro",
]

export function Files() {
  const { state } = useData()
  const access = useAccess()

  const [viewMode, setViewMode] = useState<"table" | "cards">("table")
  const [showModal, setShowModal] = useState(false)
  const [filterProject, setFilterProject] = useState("all")
  const [filterType, setFilterType] = useState("Todos")
  const [search, setSearch] = useState("")

  const q = search.trim().toLowerCase()
  const filtered = access.documents.filter((d) => {
    const mp = filterProject === "all" || d.project === filterProject
    const mt = filterType === "Todos" || d.type === filterType
    const mh =
      !q ||
      [d.name, d.type, state.projects.find((p) => p.id === d.project)?.name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q)
    return mp && mt && mh
  })

  return (
    <PageShell
      title="Archivos"
      action={access.hasPermission("DOC_MANAGE") ? "Subir archivo" : ""}
      onAction={access.hasPermission("DOC_MANAGE") ? () => setShowModal(true) : undefined}
      extra={
        <div className="flex items-center gap-2">
          <SearchInput value={search} onChange={setSearch} placeholder="Buscar archivo..." />
          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600"
          >
            <option value="all">Todos los proyectos</option>
            {access.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name.split(" ").slice(0, 3).join(" ")}
              </option>
            ))}
          </select>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600"
          >
            {FILE_TYPES_FILTER.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <div className="flex gap-1">
            {(["table", "cards"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setViewMode(v)}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                  viewMode === v
                    ? "bg-sky-500 text-white"
                    : "bg-white border border-slate-200 text-slate-600"
                }`}
              >
                {v === "table" ? "Tabla" : "Cards"}
              </button>
            ))}
          </div>
        </div>
      }
    >
      {viewMode === "table" ? (
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
          <table className="w-full">
            <thead className="border-b border-slate-100 bg-slate-50">
              <tr>
                {[
                  "Nombre",
                  "Tipo",
                  "Proyecto",
                  "Fecha",
                  "Usuario",
                  "Tamaño",
                  "",
                ].map((h) => (
                  <th key={h} className={thCls}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((d) => {
                const project = state.projects.find((p) => p.id === d.project)
                return (
                  <tr
                    key={d.id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className={tdCls}>
                      <span className="font-medium">{d.name}</span>
                    </td>
                    <td className={tdCls}>
                      <span className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded">
                        {d.type}
                      </span>
                    </td>
                    <td className={tdCls}>
                      <span className="text-xs text-slate-400">
                        {project?.name}
                      </span>
                    </td>
                    <td className={`${tdCls} text-slate-400`}>{d.date}</td>
                    <td className={tdCls}>
                      <Avatar userId={d.user} size="xs" showName />
                    </td>
                    <td className={`${tdCls} text-slate-400`}>{d.size}</td>
                    <td className={tdCls}>
                      <button className="text-sky-500 hover:underline text-xs">
                        Descargar
                      </button>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-sm text-slate-400"
                  >
                    No hay archivos con los filtros seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((d) => (
            <div
              key={d.id}
              className="bg-white rounded-xl border border-slate-100 p-4 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-mono font-bold text-slate-500 mb-3">
                {d.type}
              </div>
              <p className="text-sm font-medium text-slate-700 mb-1 line-clamp-2">
                {d.name}
              </p>
              <p className="text-xs text-slate-400 mb-2">
                {d.date} · {d.size}
              </p>
              <Badge status={d.status} size="sm" />
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-4 py-10 text-center text-sm text-slate-400">
              No hay archivos con los filtros seleccionados.
            </div>
          )}
        </div>
      )}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Subir archivo"
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            setShowModal(false)
          }}
        >
          {["Nombre", "Descripción"].map((l) => (
            <div key={l}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {l}
              </label>
              <input className={inputCls} />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Proyecto
            </label>
            <select className={inputCls}>
              {access.projects.map((p) => (
                <option key={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Tipo de archivo
            </label>
            <select className={inputCls}>
              {FILE_TYPES_FILTER.filter((t) => t !== "Todos").map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Archivo
            </label>
            <input
              type="file"
              className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-sky-50 file:text-sky-600"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button type="submit">Subir</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  )
}

// ===================== MEETINGS =====================
export function Meetings() {
  const navigate = useNavigate()
  const { state, saveMeeting } = useData()
  const access = useAccess()

  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState("")

  const q = search.trim().toLowerCase()
  const userMeetings = access.meetings.filter((m) => m.type === "meeting").filter((m) => {
    if (!q) return true
    const project = state.projects.find((p) => p.id === m.project)
    return [m.topic, m.location, m.date, project?.name ?? ""]
      .join(" ")
      .toLowerCase()
      .includes(q)
  })
  const canCreateMeeting = access.hasPermission("MEETING_CREATE") && access.projects.some((p) => access.canManageProject(p.id))

  return (
    <PageShell
      title="Reuniones"
      action={canCreateMeeting ? "Registrar reunión" : ""}
      onAction={canCreateMeeting ? () => setShowModal(true) : undefined}
      extra={<SearchInput value={search} onChange={setSearch} placeholder="Buscar reunión..." />}
    >
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50">
            <tr>
              {[
                "Fecha",
                "Hora",
                "Tema",
                "Proyecto",
                "Lugar",
                "Participantes",
                "",
              ].map((h) => (
                <th key={h} className={thCls}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {userMeetings.map((m) => {
              const project = state.projects.find((p) => p.id === m.project)
              return (
                <tr
                  key={m.id}
                  className="hover:bg-slate-50/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/app/meetings/${m.id}`)}
                >
                  <td className={`${tdCls} text-slate-400`}>{m.date}</td>
                  <td className={tdCls}>{m.time}</td>
                  <td className={tdCls}>
                    <span className="font-medium">{m.topic}</span>
                  </td>
                  <td className={tdCls}>
                    <span className="text-xs text-slate-400">
                      {project?.name}
                    </span>
                  </td>
                  <td className={`${tdCls} text-slate-400`}>{m.location}</td>
                  <td className={tdCls}>
                    <AvatarGroup userIds={m.participants} />
                  </td>
                  <td className={tdCls}>
                    <Button variant="ghost" size="sm" onClick={() => navigate(`/app/meetings/${m.id}`)}>
                      Ver
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {userMeetings.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-400">
            No hay reuniones con esta búsqueda para tus proyectos.
          </div>
        )}
      </div>
      {showModal && (
        <MeetingCreateWizard onClose={() => setShowModal(false)} />
      )}
    </PageShell>
  )
}

function MeetingCreateWizard({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0)
  const { validate, getFieldError, fieldCls } = useWizardValidation()
  const { state, saveMeeting } = useData()
  const access = useAccess()

  const manageableProjects = access.projects.filter((p) => access.canManageProject(p.id))
  const defaultProject = manageableProjects[0]?.id || access.projects[0]?.id || ""

  const [form, setForm] = useState({
    topic: "",
    project: defaultProject,
    date: new Date().toISOString().slice(0, 10),
    time: "10:00",
    location: "Sala de conferencias / Zoom",
    participants: [] as string[],
  })

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }))

  function toggleParticipant(id: string) {
    setForm((prev) => ({
      ...prev,
      participants: prev.participants.includes(id)
        ? prev.participants.filter((u) => u !== id)
        : [...prev.participants, id],
    }))
  }

  function handleFinish() {
    if (
      !validate(
        { ...form, participants: form.participants.length ? "ok" : "" },
        {
          topic: { required: true, label: "Tema de la reunión" },
          project: { required: true, label: "Proyecto" },
          date: { required: true, label: "Fecha" },
          participants: { required: true, label: "Al menos un participante" },
        }
      )
    )
      return

    saveMeeting({
      id: newId("m"),
      topic: form.topic.trim(),
      project: form.project,
      date: form.date,
      time: form.time,
      location: form.location.trim(),
      participants: form.participants.length > 0 ? form.participants : [access.userId || "u1"],
      type: "meeting",
      files: [],
    })
    onClose()
  }

  return (
    <WizardModal
      isOpen
      onClose={onClose}
      title="Programar reunión"
      steps={[
        { label: "Tema y proyecto" },
        { label: "Fecha y lugar" },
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
              Tema / Objetivo <span className="text-red-500">*</span>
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
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Proyecto <span className="text-red-500">*</span>
            </label>
            <select
              value={form.project}
              onChange={(e) => set("project", e.target.value)}
              className={fieldCls("project")}
            >
              {manageableProjects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            {getFieldError("project") && (
              <p className="text-xs text-red-500 mt-1">{getFieldError("project")}</p>
            )}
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
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Lugar / Plataforma</label>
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

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Participantes</label>
            <div className="space-y-1.5 max-h-[240px] overflow-y-auto">
              {state.users.map((u) => (
                <label
                  key={u.id}
                  className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer border transition-colors ${
                    form.participants.includes(u.id)
                      ? "border-sky-200 bg-sky-50"
                      : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.participants.includes(u.id)}
                    onChange={() => toggleParticipant(u.id)}
                    className="accent-sky-500"
                  />
                  <div className="w-6 h-6 rounded-full text-white text-[9px] font-bold flex items-center justify-center shrink-0" style={{ background: u.color }}>{u.avatar}</div>
                  <span className="text-sm text-slate-700 flex-1">{u.name}</span>
                  <span className="text-xs text-slate-400">{access.roleOfUser(u.id)?.name ?? u.role}</span>
                </label>
              ))}
            </div>
            {form.participants.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {form.participants.map((id) => {
                  const u = state.users.find((x) => x.id === id)
                  if (!u) return null
                  return (
                    <span key={id} className="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded-full text-xs font-medium text-white" style={{ background: u.color }}>
                      <span className="text-[10px]">{u.avatar}</span>
                      {u.name.split(" ")[0]}
                      <button type="button" onClick={() => toggleParticipant(id)} className="opacity-70 hover:opacity-100 ml-0.5">×</button>
                    </span>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </WizardModal>
  )
}

// ===================== FIELD VISITS =====================
export function FieldVisits() {
  const { state } = useData()
  const access = useAccess()

  const [selected, setSelected] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState("")
  const visit = access.visits.find((v) => v.id === selected)

  const q = search.trim().toLowerCase()
  const filteredVisits = access.visits.filter((v) => {
    if (!q) return true
    const project = state.projects.find((p) => p.id === v.project)
    return [v.location, v.objective, v.date, project?.name ?? ""]
      .join(" ")
      .toLowerCase()
      .includes(q)
  })

  if (selected && visit) {
    const project = state.projects.find((p) => p.id === visit.project)
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <button
          onClick={() => setSelected(null)}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors"
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Visitas de campo
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-slate-100 p-6">
              <h2 className="font-bold text-slate-800 text-lg mb-4">
                {visit.location}
              </h2>
              <dl className="space-y-3 text-sm">
                {[
                  ["Fecha", visit.date],
                  ["Proyecto", project?.name],
                  ["Objetivo", visit.objective],
                  [
                    "Responsable",
                    state.users.find((u) => u.id === visit.responsible)?.name,
                  ],
                ].map(([k, v]) => (
                  <div key={k as string} className="flex gap-3">
                    <dt className="text-slate-400 w-24 shrink-0 text-xs">
                      {k}
                    </dt>
                    <dd className="text-slate-700 font-medium text-sm">
                      {v as string}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="bg-white rounded-xl border border-slate-100 p-5">
              <h3 className="font-semibold text-slate-700 mb-2 text-sm">
                Observaciones
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {visit.observations}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-slate-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-700 text-sm">
                Fotografías ({visit.photos})
              </h3>
              <Button size="sm">Agregar fotografías</Button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: visit.photos }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-square rounded-lg overflow-hidden hover:opacity-90 transition-opacity cursor-pointer bg-slate-100"
                  style={{
                    backgroundImage: `url(https://images.unsplash.com/photo-${["1504307651254-35680f356dfd", "1590859808308-3d2d9c515b1a", "1503387762-592deb58ef4e", "1541888946425-d81bb19240f5", "1556909114-f6e7ad7d3136", "1517581177682-a085bb7ffb38", "1469571486292-0ba58a3f068b", "1531496730074-83b2ff8e8c44", "1523413555510-a5d958f01b3c", "1543674892-7d64994d60e1", "1558618666-fcd25c85cd64", "1504307651254-35680f356dfd"][idx % 12]}?w=150&h=150&fit=crop&auto=format)`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <PageShell
      title="Visitas de campo"
      action={access.hasPermission("VISIT_CREATE") ? "Registrar visita" : ""}
      onAction={access.hasPermission("VISIT_CREATE") ? () => setShowModal(true) : undefined}
      extra={<SearchInput value={search} onChange={setSearch} placeholder="Buscar visita..." />}
    >
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50">
            <tr>
              {[
                "Fecha",
                "Lugar",
                "Proyecto",
                "Objetivo",
                "Responsable",
                "Fotos",
                "",
              ].map((h) => (
                <th key={h} className={thCls}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredVisits.map((v) => {
              const project = state.projects.find((p) => p.id === v.project)
              return (
                <tr
                  key={v.id}
                  onClick={() => setSelected(v.id)}
                  className="hover:bg-slate-50/50 cursor-pointer transition-colors"
                >
                  <td className={`${tdCls} text-slate-400`}>{v.date}</td>
                  <td className={tdCls}>
                    <span className="font-medium">{v.location}</span>
                  </td>
                  <td className={tdCls}>
                    <span className="text-xs text-slate-400">
                      {project?.name}
                    </span>
                  </td>
                  <td className={tdCls}>
                    <span className="line-clamp-1">{v.objective}</span>
                  </td>
                  <td className={tdCls}>
                    <Avatar userId={v.responsible} size="xs" showName />
                  </td>
                  <td className={tdCls}>
                    <span className="text-xs text-slate-400">{v.photos}</span>
                  </td>
                  <td className={tdCls}>
                    <Button variant="ghost" size="sm">
                      Ver detalle
                    </Button>
                  </td>
                </tr>
              )
            })}
            {filteredVisits.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-sm text-slate-400">
                  No hay visitas con esta búsqueda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Registrar visita de campo"
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            setShowModal(false)
          }}
        >
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Proyecto
            </label>
            <select className={inputCls}>
              {access.projects.map((p) => (
                <option key={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          {["Lugar", "Objetivo"].map((l) => (
            <div key={l}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {l}
              </label>
              <input className={inputCls} />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Fecha
            </label>
            <input type="date" className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Observaciones
            </label>
            <textarea rows={3} className={inputCls} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </Button>
            <Button type="submit">Registrar</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  )
}

// ===================== USERS =====================
export function Users() {
  const { state, saveUser, update } = useData()
  const access = useAccess()

  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [form, setForm] = useState({ name: "", email: "", roleId: "role3", status: "active" as User["status"] })
  const [search, setSearch] = useState("")

  const canManage = access.hasPermission("USER_MANAGE")

  const q = search.trim().toLowerCase()
  const filteredUsers = state.users.filter(
    (u) =>
      !q ||
      [u.name, u.email, u.role, state.roles.find((r) => r.id === u.roleId)?.name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q),
  )

  function handleCreate() {
    if (!form.name || !form.email) return
    const newUser: User = {
      id: newId("u"),
      name: form.name,
      email: form.email,
      password: "cambio123",
      roleId: form.roleId,
      role: state.roles.find((r) => r.id === form.roleId)?.name || "Consultor",
      avatar: form.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase(),
      status: form.status,
      color: "#6366F1",
    }
    saveUser(newUser)
    setForm({ name: "", email: "", roleId: "role3", status: "active" })
    setShowModal(false)
  }

  function handleEdit() {
    if (!editingUser || !form.name || !form.email) return
    update("users", (prev) =>
      prev.map((u) =>
        u.id === editingUser.id
          ? { ...u, name: form.name, email: form.email, roleId: form.roleId, role: state.roles.find((r) => r.id === form.roleId)?.name || u.role, status: form.status }
          : u
      )
    )
    setEditingUser(null)
    setForm({ name: "", email: "", roleId: "role3", status: "active" })
    setShowModal(false)
  }

  function openEdit(u: User) {
    setEditingUser(u)
    setForm({ name: u.name, email: u.email, roleId: u.roleId || "role3", status: u.status })
    setShowModal(true)
  }

  // Get projects for each user
  function getUserProjects(userId: string) {
    return state.projects.filter((p) => p.manager === userId || p.members.includes(userId))
  }

  return (
    <PageShell
      title="Usuarios"
      action={canManage ? "Nuevo usuario" : ""}
      onAction={canManage ? () => { setEditingUser(null); setForm({ name: "", email: "", roleId: "role3", status: "active" }); setShowModal(true) } : undefined}
      extra={<SearchInput value={search} onChange={setSearch} placeholder="Buscar usuario..." />}
    >
      <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50">
            <tr>
              {["Usuario", "Email", "Rol", "Proyectos", "Estado", ""].map((h) => (
                <th key={h} className={thCls}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredUsers.map((u) => {
              const userRole = state.roles.find((r) => r.id === u.roleId)
              const userProjects = getUserProjects(u.id)
              return (
                <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className={tdCls}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: u.color }}>
                        {u.avatar}
                      </div>
                      <span className="font-medium">{u.name}</span>
                    </div>
                  </td>
                  <td className={`${tdCls} text-slate-400`}>{u.email}</td>
                  <td className={tdCls}>
                    <span className="text-xs bg-slate-100 px-2 py-1 rounded-full">{userRole?.name || u.role}</span>
                  </td>
                  <td className={tdCls}>
                    <div className="flex flex-wrap gap-1">
                      {userProjects.map((p) => (
                        <span key={p.id} className="text-[10px] bg-sky-50 text-sky-700 px-2 py-0.5 rounded">
                          {p.name}
                        </span>
                      ))}
                      {userProjects.length === 0 && (
                        <span className="text-[10px] text-slate-400">Sin proyectos asignados</span>
                      )}
                    </div>
                  </td>
                  <td className={tdCls}>
                    <Badge status={u.status === "active" ? "active" : "paused"} size="sm" />
                  </td>
                  <td className={tdCls}>
                    {canManage && (
                      <Button variant="ghost" size="sm" onClick={() => openEdit(u)}>Editar</Button>
                    )}
                  </td>
                </tr>
              )
            })}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-slate-400">
                  No hay usuarios con esta búsqueda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingUser(null) }}
        title={editingUser ? "Editar usuario" : "Nuevo usuario"}
      >
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); editingUser ? handleEdit() : handleCreate() }}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Nombre completo</label>
            <input className={inputCls} value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Correo electrónico</label>
            <input className={inputCls} type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Rol</label>
            <select className={inputCls} value={form.roleId} onChange={(e) => setForm((p) => ({ ...p, roleId: e.target.value }))}>
              {state.roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Estado</label>
            <select className={inputCls} value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as User["status"] }))}>
              <option value="active">Activo</option>
              <option value="inactive">Inactivo</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => { setShowModal(false); setEditingUser(null) }}>Cancelar</Button>
            <Button type="submit">{editingUser ? "Guardar cambios" : "Crear usuario"}</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  )
}

// ===================== ROLES =====================
export function Roles() {
  const { state, update } = useData()
  const access = useAccess()

  const [selected, setSelected] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [form, setForm] = useState<{ name: string; description: string; perms: Record<string, boolean> }>({
    name: "",
    description: "",
    perms: {},
  })

  const role = state.roles.find((r) => r.id === selected)
  const canManage = access.hasPermission("ROLE_MANAGE")

  function handleEdit() {
    if (!editingRole || !form.name) return
    const activePerms = Object.values(form.perms).filter(Boolean).length
    update("roles", (prev) =>
      prev.map((r) =>
        r.id === editingRole.id
          ? { ...r, name: form.name, description: form.description, permissions: activePerms, perms: { ...form.perms } }
          : r
      )
    )
    setEditingRole(null)
    setForm({ name: "", description: "", perms: {} })
    setShowModal(false)
  }

  function openEdit(r: Role) {
    setEditingRole(r)
    setForm({ name: r.name, description: r.description, perms: { ...r.perms } })
    setShowModal(true)
  }

  function togglePermInline(roleId: string, permKey: string) {
    update("roles", (prev) =>
      prev.map((r) => {
        if (r.id !== roleId) return r
        const newPerms = { ...r.perms, [permKey]: !r.perms[permKey] }
        const activePerms = Object.values(newPerms).filter(Boolean).length
        return { ...r, perms: newPerms, permissions: activePerms }
      })
    )
  }

  if (selected && role) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <button
          onClick={() => setSelected(null)}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-500 mb-5 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Roles y permisos
        </button>
        <div className="bg-white rounded-xl border border-slate-100 p-6 mb-5">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-bold text-slate-800">{role.name}</h2>
            {canManage && (
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => openEdit(role)}>Editar nombre</Button>
              </div>
            )}
          </div>
          <p className="text-sm text-slate-500">{role.description}</p>
          <p className="text-xs text-slate-400 mt-2">{role.permissions} permisos activos de {PERMISSIONS.length} totales</p>
          <p className="text-[11px] text-slate-400 mt-1">Los roles del sistema son fijos: no se pueden crear ni eliminar, solo ajustar sus permisos.</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-700 text-sm">Matriz de permisos</h3>
            {canManage && (
              <span className="text-xs text-slate-400">Haz clic para activar/desactivar</span>
            )}
          </div>
          <div className="space-y-4">
            {PERMISSION_CATEGORIES.map((cat) => (
              <div key={cat}>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{cat}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PERMISSIONS.filter((p) => p.category === cat).map((perm) => {
                    const granted = role.perms[perm.key] ?? false
                    return (
                      <button
                        key={perm.key}
                        type="button"
                        disabled={!canManage}
                        onClick={() => togglePermInline(role.id, perm.key)}
                        className={`flex items-center justify-between px-4 py-2.5 rounded-lg border transition-colors ${
                          granted ? "bg-green-50 border-green-100" : "bg-slate-50 border-slate-100"
                        } ${canManage ? "cursor-pointer hover:ring-2 hover:ring-sky-200" : "cursor-default"}`}
                      >
                        <span className={`text-sm ${granted ? "text-green-700" : "text-slate-400"}`}>{perm.label}</span>
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${granted ? "bg-green-500" : "bg-slate-200"}`}>
                          {granted ? (
                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditingRole(null) }} title="Editar rol">
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleEdit() }}>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Nombre del rol</label>
              <input className={inputCls} value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label>
              <input className={inputCls} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => { setShowModal(false); setEditingRole(null) }}>Cancelar</Button>
              <Button type="submit">Guardar cambios</Button>
            </div>
          </form>
        </Modal>
      </div>
    )
  }

  return (
    <PageShell title="Roles y permisos">
      <p className="text-xs text-slate-400 -mt-2 mb-4">
        Roles fijos del sistema. Cada rol define qué puede hacer cada usuario; los permisos se ajustan por rol.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {state.roles.map((r) => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl border border-slate-100 p-5 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div onClick={() => setSelected(r.id)}>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-lg mb-4">🛡</div>
              <h3 className="font-semibold text-slate-800 mb-1">{r.name}</h3>
              <p className="text-xs text-slate-400 mb-3">{r.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">{r.permissions} permisos activos</span>
                <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
            {canManage && (
              <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
                <Button variant="ghost" size="sm" onClick={() => openEdit(r)}>Editar</Button>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditingRole(null) }} title="Editar rol">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleEdit() }}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Nombre del rol</label>
            <input className={inputCls} value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label>
            <input className={inputCls} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => { setShowModal(false); setEditingRole(null) }}>Cancelar</Button>
            <Button type="submit">Guardar cambios</Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  )
}

// ===================== WORKLOAD =====================
export function Workload() {
  const { state } = useData()
  const access = useAccess()

  const userTasks = state.users.map((u) => {
    const assigned = access.tasks.filter((t) => t.assignee === u.id)
    return {
      user: u,
      total: assigned.length,
      pending: assigned.filter((t) => t.status === "assigned" || t.status === "returned").length,
      submitted: assigned.filter((t) => t.status === "submitted").length,
      completed: assigned.filter((t) => t.status === "approved").length,
    }
  })

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Carga de trabajo</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Distribución de tareas por colaborador
          </p>
        </div>
      </div>
      <div className="space-y-4">
        {userTasks.map((ut, i) => (
          <motion.div
            key={ut.user.id}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0, transition: { delay: i * 0.08 } }}
            className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ background: ut.user.color }}
                >
                  {ut.user.avatar}
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{ut.user.name}</p>
                  <p className="text-xs text-slate-400">{ut.user.role}</p>
                </div>
              </div>
              <span className="text-sm font-bold text-slate-700">
                {ut.total} tareas
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              {[
                { label: "Pendiente", val: ut.pending, color: "#94A3B8" },
                { label: "Por confirmar", val: ut.submitted, color: "#8B5CF6" },
                { label: "Completadas", val: ut.completed, color: "#16A34A" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="text-center p-3 rounded-lg bg-slate-50"
                >
                  <p className="text-xl font-bold" style={{ color: s.color }}>
                    {s.val}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Completado</span>
                <span className="font-medium text-slate-700">
                  {ut.total ? Math.round((ut.completed / ut.total) * 100) : 0}%
                </span>
              </div>
              <ProgressBar
                value={
                  ut.total ? Math.round((ut.completed / ut.total) * 100) : 0
                }
                color={ut.user.color}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// ===================== ANALYTICS =====================
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

export function Analytics() {
  const { state } = useData()
  const access = useAccess()

  const [compareProject, setCompareProject] = useState("all")

  const tasksByStatus = [
    {
      name: "Asignada",
      value: state.tasks.filter((t) => t.status === "assigned").length,
      color: "#94A3B8",
    },
    {
      name: "Pendiente de confirmación",
      value: state.tasks.filter((t) => t.status === "submitted").length,
      color: "#8B5CF6",
    },
    {
      name: "Devuelta",
      value: state.tasks.filter((t) => t.status === "returned").length,
      color: "#F59E0B",
    },
    {
      name: "Aprobada",
      value: state.tasks.filter((t) => t.status === "approved").length,
      color: "#16A34A",
    },
    {
      name: "Atrasada",
      value: state.tasks.filter((t) => isOverdueTask(t)).length,
      color: "#DC2626",
    },
  ].filter((s) => s.value > 0)

  const tasksByProject = state.projects.slice(0, 4).map((p) => ({
    name: p.name.split(" ").slice(0, 2).join(" "),
    total: state.tasks.filter((t) => t.project === p.id).length,
    completadas: state.tasks.filter(
      (t) => t.project === p.id && t.status === "approved",
    ).length,
  }))

  // Meetings vs visits comparison by project
  const comparisonData = state.projects
    .map((p) => ({
      id: p.id,
      name: p.name.split(" ").slice(0, 2).join(" "),
      reuniones: access.meetings.filter(
        (m) => m.type === "meeting" && m.project === p.id,
      ).length,
      visitas: access.visits.filter((v) => v.project === p.id).length,
    }))
    .filter((d) => compareProject === "all" || d.id === compareProject)

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <h1 className="text-xl font-bold text-slate-800">
        Reportes administrativos
      </h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-700 mb-4 text-sm">
            Tareas por estado
          </h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie
                  data={tasksByStatus}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                >
                  {tasksByStatus.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 flex-1">
              {tasksByStatus.map((s) => (
                <div key={s.name} className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ background: s.color }}
                  />
                  <span className="text-xs text-slate-600 flex-1">
                    {s.name}
                  </span>
                  <span className="text-xs font-bold text-slate-800">
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-700 mb-4 text-sm">
            Tareas por proyecto
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={tasksByProject} barSize={10}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis hide />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar
                dataKey="total"
                name="Total"
                fill="#E2E8F0"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="completadas"
                name="Completadas"
                fill="#0EA5E9"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* NEW: Meetings vs Visits comparison chart */}
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-slate-700 text-sm">
                Comparar proyectos: Reuniones vs Visitas
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Distribución de actividades por proyecto
              </p>
            </div>
            <select
              value={compareProject}
              onChange={(e) => setCompareProject(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-600"
            >
              <option value="all">Todos los proyectos</option>
              {state.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name.split(" ").slice(0, 3).join(" ")}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <div className="w-3 h-3 rounded-sm bg-sky-400" />
              Reuniones
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <div className="w-3 h-3 rounded-sm bg-amber-400" />
              Visitas de campo
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={comparisonData} barSize={16} barCategoryGap="30%">
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 10, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  fontSize: 12,
                  borderRadius: 8,
                  border: "1px solid #E2E8F0",
                }}
              />
              <Bar
                dataKey="reuniones"
                name="Reuniones"
                fill="#0EA5E9"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="visitas"
                name="Visitas"
                fill="#F59E0B"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
          {/* Summary numbers below chart */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-50">
            {comparisonData.map((d) => (
              <div
                key={d.id}
                className="text-center p-3 rounded-lg bg-slate-50"
              >
                <p className="text-xs font-medium text-slate-600 mb-2 truncate">
                  {d.name}
                </p>
                <div className="flex justify-center gap-3">
                  <div>
                    <p className="text-lg font-bold text-sky-500">
                      {d.reuniones}
                    </p>
                    <p className="text-[10px] text-slate-400">Reun.</p>
                  </div>
                  <div className="w-px bg-slate-200" />
                  <div>
                    <p className="text-lg font-bold text-amber-500">
                      {d.visitas}
                    </p>
                    <p className="text-[10px] text-slate-400">Vis.</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-700 mb-4 text-sm">
            Progreso de proyectos
          </h3>
          <div className="space-y-4">
            {state.projects
              .filter((p) => p.status !== "completed")
              .map((p) => (
                <div key={p.id}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-600 font-medium">
                      {p.name.split(" ").slice(0, 3).join(" ")}
                    </span>
                    <span className="text-slate-400">{p.progress}%</span>
                  </div>
                  <ProgressBar value={p.progress} color={p.color} size="sm" />
                </div>
              ))}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-700 mb-4 text-sm">
            Resumen de actividades
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "Reuniones programadas",
                val: access.meetings.filter((m) => m.type === "meeting").length,
                icon: "👥",
                color: "bg-sky-50 text-sky-700",
              },
              {
                label: "Visitas de campo",
                val: access.visits.length,
                icon: "🗺",
                color: "bg-amber-50 text-amber-700",
              },
              {
                label: "Informes en revisión",
                val: access.reports.filter(
                  (r) => r.status === "review" || r.status === "in_review",
                ).length,
                icon: "📋",
                color: "bg-purple-50 text-purple-700",
              },
              {
                label: "Tareas activas",
                val: access.tasks.filter(
                  (t) => t.status !== "approved",
                ).length,
                icon: "⚡",
                color: "bg-green-50 text-green-700",
              },
            ].map((s) => (
              <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
                <div className="text-2xl mb-1">{s.icon}</div>
                <div className="text-2xl font-bold">{s.val}</div>
                <div className="text-xs mt-0.5 opacity-80">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ===================== SETTINGS =====================
export function Settings() {
  const { user } = useAuth()
  const { state, resetDemoData } = useData()
  const [activeTab, setActiveTab] = useState("Perfil")
  const tabs = ["Perfil", "Preferencias", "Notificaciones", "Datos demo"]
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-xl font-bold text-slate-800 mb-5">Configuración</h1>
      <div className="flex gap-0 border-b border-slate-200 mb-6">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-all ${
              activeTab === t
                ? "border-sky-500 text-sky-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      {activeTab === "Perfil" && (
        <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-sky-500 flex items-center justify-center text-white text-xl font-bold">
              CM
            </div>
            <div>
              <p className="font-semibold text-slate-800">Carlos Martínez</p>
              <p className="text-sm text-slate-400">Gerente de Proyecto</p>
              <button className="text-xs text-sky-500 hover:underline mt-1">
                Cambiar foto
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              ["Nombre completo", "Carlos Martínez"],
              ["Correo electrónico", "carlos@srconsultores.com"],
              ["Cargo", "Gerente de Proyecto"],
              ["Teléfono", "+52 55 1234 5678"],
            ].map(([l, v]) => (
              <div key={l}>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {l}
                </label>
                <input defaultValue={v as string} className={inputCls} />
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <Button>Guardar cambios</Button>
          </div>
        </div>
      )}
      {activeTab === "Preferencias" && (
        <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-4">
          {[
            ["Idioma del sistema", "Español"],
            ["Zona horaria", "América/Mexico_City"],
            ["Formato de fecha", "DD/MM/AAAA"],
          ].map(([l, v]) => (
            <div key={l}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {l}
              </label>
              <select className={inputCls} defaultValue={v as string}>
                <option>{v as string}</option>
              </select>
            </div>
          ))}
          <div className="flex justify-end">
            <Button>Guardar</Button>
          </div>
        </div>
      )}
      {activeTab === "Notificaciones" && (
        <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-4">
          {[
            ["Tareas asignadas", true],
            ["Comentarios en tareas", true],
            ["Informes para revisar", true],
            ["Reuniones programadas", false],
            ["Resumen semanal", false],
          ].map(([l, def]) => (
            <div
              key={l as string}
              className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0"
            >
              <span className="text-sm text-slate-700">{l as string}</span>
              <button
                className={`w-10 h-5 rounded-full transition-colors ${
                  def ? "bg-sky-500" : "bg-slate-200"
                } relative`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white shadow absolute top-0.5 transition-all ${
                    def ? "right-0.5" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      )}
      {activeTab === "Datos demo" && (
        <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-4">
          <h3 className="font-semibold text-slate-700 text-sm">Restablecer datos de demostración</h3>
          <p className="text-sm text-slate-500">
            Restaura todos los datos (usuarios, proyectos, tareas, reuniones, actas, accesos y notificaciones)
            a su estado inicial de semilla. Los cambios realizados durante la sesión se perderán.
          </p>
          <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 text-xs text-amber-700">
            Usuario actual: {user?.name ?? "—"} · {state.projects.length} proyectos · {state.tasks.length} tareas · {state.meetings.length} reuniones
          </div>
          <div>
            <Button
              variant="danger"
              onClick={() => {
                if (window.confirm("¿Restablecer todos los datos demo? Esta acción no se puede deshacer.")) {
                  resetDemoData()
                }
              }}
            >
              Restablecer datos demo
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// ===================== HELPERS =====================
function PageShell({
  title,
  action,
  onAction,
  children,
  extra,
}: {
  title: string
  action?: string
  onAction?: () => void
  children: React.ReactNode
  extra?: React.ReactNode
}) {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">{title}</h1>
        <div className="flex items-center gap-3">
          {extra}
          {action && onAction && (
            <Button size="sm" onClick={onAction}>
              {action}
            </Button>
          )}
        </div>
      </div>
      {children}
    </div>
  )
}
