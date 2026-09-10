import { motion } from "framer-motion";

interface TimeBarResult {
  pct: number;
  daysLeft: number;
  isOverdue: boolean;
  isNearDeadline: boolean;
  isCompleted: boolean;
  color: string;
  label: string;
}

export function calcTimeProgress(startDate: string, endDate: string, completed = false): TimeBarResult {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const now = Date.now();
  const total = end - start;
  const elapsed = now - start;
  const pct = total > 0 ? Math.min(100, Math.max(0, (elapsed / total) * 100)) : 0;
  const daysLeft = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  const isOverdue = now > end && !completed;
  const isNearDeadline = daysLeft > 0 && daysLeft <= 30 && !completed;
  const isCompleted = completed;

  let color = "#0EA5E9"; // blue — sufficient time
  let label = "";

  if (isCompleted) {
    color = "#16A34A";
    label = "Finalizado";
  } else if (isOverdue) {
    color = "#DC2626";
    const overdueDays = Math.abs(daysLeft);
    label = `Atrasado ${overdueDays} día${overdueDays !== 1 ? "s" : ""}`;
  } else if (isNearDeadline) {
    color = "#F59E0B";
    label = daysLeft === 1 ? "Vence mañana" : `Faltan ${daysLeft} días`;
  } else if (daysLeft > 30) {
    const months = Math.floor(daysLeft / 30);
    label = months >= 2 ? `Faltan ${months} meses` : `Faltan ${daysLeft} días`;
  } else {
    label = `Faltan ${daysLeft} días`;
  }

  return { pct, daysLeft, isOverdue, isNearDeadline, isCompleted, color, label };
}

interface TimeBarProps {
  startDate: string;
  endDate: string;
  completed?: boolean;
  showDates?: boolean;
  size?: "sm" | "md";
}

export default function TimeBar({ startDate, endDate, completed = false, showDates = false, size = "md" }: TimeBarProps) {
  const { pct, color, label, isOverdue, isCompleted } = calcTimeProgress(startDate, endDate, completed);
  const h = size === "sm" ? "h-1.5" : "h-2";

  return (
    <div className="w-full">
      {showDates && (
        <div className="flex justify-between text-xs text-slate-400 mb-1.5">
          <span>Inicio: {formatDate(startDate)}</span>
          <span
            className={`font-medium ${isOverdue ? "text-red-500" : isCompleted ? "text-green-600" : "text-slate-500"}`}
          >
            {label}
          </span>
          <span>Fin: {formatDate(endDate)}</span>
        </div>
      )}
      <div className={`w-full bg-slate-100 rounded-full overflow-hidden ${h}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      {!showDates && (
        <p className={`text-xs mt-1 font-medium`} style={{ color }}>
          {label}
        </p>
      )}
    </div>
  );
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
}
