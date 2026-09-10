import { motion } from "framer-motion";

interface ProgressBarProps {
  value: number;
  size?: "sm" | "md";
  color?: string;
  showLabel?: boolean;
}

export default function ProgressBar({ value, size = "md", color = "#0EA5E9", showLabel = false }: ProgressBarProps) {
  const h = size === "sm" ? "h-1" : "h-1.5";
  return (
    <div className="flex items-center gap-2 w-full">
      <div className={`flex-1 bg-slate-100 rounded-full overflow-hidden ${h}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      {showLabel && <span className="text-xs text-slate-500 tabular-nums w-8 text-right">{value}%</span>}
    </div>
  );
}
