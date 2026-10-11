import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { AvatarGroup } from "@/features/system/components/ui/Avatar";
import Button from "@/features/system/components/ui/Button";
import WizardModal from "@/features/system/components/ui/WizardModal";
import { useWizardValidation } from "@/features/system/components/ui/useWizardValidation";
import { useData } from "@/features/system/context/DataContext";
import { useAccess } from "@/features/system/security/useAccess";
import { newId } from "@/features/system/services/repository";
import type { Meeting } from "@/features/system/data/types";

const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DAYS = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];

export default function Calendar() {
  const navigate = useNavigate();
  const { state, saveMeeting } = useData();
  const access = useAccess();

  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(8); // Septiembre 2026
  const [selected, setSelected] = useState<Meeting | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [meetingFiles, setMeetingFiles] = useState<{ name: string; size: string }[]>([
    { name: "Agenda_reunion.pdf", size: "120 KB" },
    { name: "Presentacion_avances.pptx", size: "2.4 MB" },
  ]);

  const userMeetings = access.meetings;
  const userVisits = access.visits;

  // Combination of accessible meetings and visits mapped to calendar format
  const calendarEvents: Meeting[] = [
    ...userMeetings,
    ...userVisits.map((v) => ({
      id: v.id,
      project: v.project,
      date: v.date,
      time: "09:00",
      topic: `Visita: ${v.location}`,
      location: v.location,
      participants: [v.responsible, ...(v.participants || [])],
      type: "visit" as const,
      files: [],
    })),
  ];

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  function prev() { if (month === 0) { setMonth(11); setYear((y) => y - 1); } else setMonth((m) => m - 1); }
  function next() { if (month === 11) { setMonth(0); setYear((y) => y + 1); } else setMonth((m) => m + 1); }

  function eventsOnDay(day: number) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return calendarEvents.filter((m) => m.date === dateStr);
  }

  function toggleParticipant(id: string) {
    setSelectedParticipants((prev) => prev.includes(id) ? prev.filter((u) => u !== id) : [...prev, id]);
  }

  const nulls: null[] = Array.from({ length: firstDay }, () => null);
  const days: number[] = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const cells: (number | null)[] = [...nulls, ...days];

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  const todayDate = today.getDate();

  const canCreateMeeting = access.hasPermission("MEETING_CREATE") && access.projects.some((p) => access.canManageProject(p.id));

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-4">
          <button onClick={prev} className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 flex items-center justify-center transition-colors">
            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-lg font-bold text-slate-800">{MONTHS[month]} {year}</h2>
          <button onClick={next} className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 flex items-center justify-center transition-colors">
            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <div className="w-3 h-3 rounded-full bg-sky-400" />Reunión
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <div className="w-3 h-3 rounded-full bg-amber-400" />Visita de campo
          </div>
          {canCreateMeeting && (
            <Button size="sm" onClick={() => setShowModal(true)}
              icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
            >
              Programar reunión
            </Button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-7 border-b border-slate-100">
          {DAYS.map((d) => (
            <div key={d} className="py-3 text-center text-xs font-semibold text-slate-400">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((day, i) => {
            const evts = day ? eventsOnDay(day) : [];
            const isToday = isCurrentMonth && day === todayDate;
            return (
              <div
                key={i}
                className={`min-h-[100px] p-2 border-b border-r border-slate-50 ${day ? "hover:bg-slate-50/50 transition-colors" : "bg-slate-50/30"}`}
              >
                {day && (
                  <>
                    <span className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full ${isToday ? "bg-sky-500 text-white" : "text-slate-600"}`}>{day}</span>
                    <div className="mt-1 space-y-1">
                      {evts.map((evt) => (
                        <button
                          key={evt.id}
                          onClick={() => setSelected(evt)}
                          className={`w-full text-left px-1.5 py-0.5 rounded text-[10px] font-medium truncate ${evt.type === "visit" ? "bg-amber-50 text-amber-700" : "bg-sky-50 text-sky-700"}`}
                        >
                          {evt.topic}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Event detail */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center p-4"
            onClick={() => setSelected(null)}
          >
            <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.96, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-white rounded-xl shadow-xl w-full max-w-md border border-slate-100 overflow-hidden"
            >
              <div className="p-6 pb-4">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full ${selected.type === "visit" ? "bg-amber-50 text-amber-700" : "bg-sky-50 text-sky-700"}`}>
                      {selected.type === "visit" ? "🗺 Visita de campo" : "👥 Reunión"}
                    </span>
                    <h3 className="font-bold text-slate-800 mt-2">{selected.topic}</h3>
                  </div>
                  <button onClick={() => setSelected(null)} className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
                <dl className="space-y-2 text-sm mb-4">
                  {[
                    ["Fecha", selected.date],
                    ["Hora", selected.time || "—"],
                    ["Lugar", selected.location || "—"],
                    ["Proyecto", state.projects.find((p) => p.id === selected.project)?.name || "—"],
                  ].map(([k, v]) => (
                    <div key={k as string} className="flex gap-3">
                      <dt className="text-slate-400 w-20 shrink-0 text-xs">{k}</dt>
                      <dd className="text-slate-700 font-medium text-sm">{v as string}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mb-4">
                  <span className="text-xs text-slate-400 block mb-2">Participantes</span>
                  <AvatarGroup userIds={selected.participants} />
                </div>
                {selected.type !== "visit" && (
                  <div className="pt-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full justify-center"
                      onClick={() => {
                        setSelected(null);
                        navigate(`/app/meetings/${selected.id}`);
                      }}
                    >
                      Ver detalle de reunión y accesos →
                    </Button>
                  </div>
                )}
              </div>

              {/* Archivos extras section */}
              <div className="border-t border-slate-100 bg-slate-50/50 p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Archivos extras</p>
                  <label className="cursor-pointer">
                    <input type="file" className="hidden" />
                    <span className="inline-flex items-center gap-1 text-xs text-sky-500 hover:text-sky-600 font-medium transition-colors">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      Subir
                    </span>
                  </label>
                </div>
                <div className="space-y-2">
                  {meetingFiles.map((f, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-100">
                      <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-[9px] font-mono font-bold text-slate-500">
                        {f.name.split(".").pop()?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-700 truncate">{f.name}</p>
                        <p className="text-[10px] text-slate-400">{f.size}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button className="text-[10px] text-sky-500 hover:underline">Ver</button>
                        <span className="text-slate-200">|</span>
                        <button className="text-[10px] text-sky-500 hover:underline">↓</button>
                        <span className="text-slate-200">|</span>
                        <button
                          onClick={() => setMeetingFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-[10px] text-red-400 hover:underline"
                        >✕</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {showModal && (
        <CalendarMeetingWizard
          onClose={() => { setShowModal(false); setSelectedParticipants([]); }}
          selectedParticipants={selectedParticipants}
          toggleParticipant={toggleParticipant}
        />
      )}
    </div>
  );
}

function CalendarMeetingWizard({
  onClose,
  selectedParticipants,
  toggleParticipant,
}: {
  onClose: () => void;
  selectedParticipants: string[];
  toggleParticipant: (id: string) => void;
}) {
  const [step, setStep] = useState(0);
  const { validate, getFieldError, fieldCls } = useWizardValidation();
  const { state, saveMeeting } = useData();
  const access = useAccess();

  const manageableProjects = access.projects.filter((p) => access.canManageProject(p.id));
  const defaultProject = manageableProjects[0]?.id || access.projects[0]?.id || "";

  const [form, setForm] = useState({
    topic: "",
    project: defaultProject,
    date: new Date().toISOString().slice(0, 10),
    time: "10:00",
    location: "Sala de conferencias / Zoom",
  });

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  function handleFinish() {
    if (!validate(form, {
      topic: { required: true, label: "Tema de la reunión" },
      project: { required: true, label: "Proyecto" },
      date: { required: true, label: "Fecha" },
    })) return;

    saveMeeting({
      id: newId("m"),
      topic: form.topic.trim(),
      project: form.project,
      date: form.date,
      time: form.time,
      location: form.location.trim(),
      participants: selectedParticipants.length > 0 ? selectedParticipants : [access.userId || "u1"],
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
                    selectedParticipants.includes(u.id)
                      ? "border-sky-200 bg-sky-50"
                      : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedParticipants.includes(u.id)}
                    onChange={() => toggleParticipant(u.id)}
                    className="accent-sky-500"
                  />
                  <div className="w-6 h-6 rounded-full text-white text-[9px] font-bold flex items-center justify-center shrink-0" style={{ background: u.color }}>{u.avatar}</div>
                  <span className="text-sm text-slate-700 flex-1">{u.name}</span>
                  <span className="text-xs text-slate-400">{access.roleOfUser(u.id)?.name ?? u.role}</span>
                </label>
              ))}
            </div>
            {selectedParticipants.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {selectedParticipants.map((id) => {
                  const u = state.users.find((x) => x.id === id);
                  if (!u) return null;
                  return (
                    <span key={id} className="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded-full text-xs font-medium text-white" style={{ background: u.color }}>
                      <span className="text-[10px]">{u.avatar}</span>
                      {u.name.split(" ")[0]}
                      <button type="button" onClick={() => toggleParticipant(id)} className="opacity-70 hover:opacity-100 ml-0.5">×</button>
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
