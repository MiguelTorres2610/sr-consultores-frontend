import type { ReactNode } from "react";
import { C } from "../../theme/tokens";

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div
        className="h-px w-8"
        style={{ background: `linear-gradient(90deg, ${C.accent}, transparent)` }}
      />
      <span
        className="text-[11px] font-semibold tracking-[0.22em] uppercase"
        style={{ color: C.accentLight }}
      >
        {children}
      </span>
    </div>
  );
}
