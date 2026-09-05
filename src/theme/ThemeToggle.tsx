import { motion } from "framer-motion";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

export function ThemeToggle({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  return (
    <motion.button
      onClick={toggle}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
      aria-label={dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      className="relative flex items-center rounded-full flex-shrink-0 cursor-pointer"
      style={{
        width: 54,
        height: 28,
        background: "var(--c-surface2)",
        border: "1px solid var(--c-border)",
        padding: 0,
        outline: "none",
      }}
    >
      {/* Sun — left */}
      <motion.span
        animate={{ opacity: dark ? 0.35 : 1, scale: dark ? 0.75 : 1 }}
        transition={{ duration: 0.3, ease }}
        className="absolute left-[6px] flex items-center justify-center pointer-events-none"
        style={{ zIndex: 2 }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
          stroke={dark ? "var(--c-text3)" : "#D97706"}
          strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4"/>
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
        </svg>
      </motion.span>

      {/* Moon — right */}
      <motion.span
        animate={{ opacity: dark ? 1 : 0.35, scale: dark ? 1 : 0.75 }}
        transition={{ duration: 0.3, ease }}
        className="absolute right-[6px] flex items-center justify-center pointer-events-none"
        style={{ zIndex: 2 }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24"
          fill={dark ? "var(--c-accent-light)" : "none"}
          stroke={dark ? "var(--c-accent-light)" : "var(--c-text3)"}
          strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      </motion.span>

      {/* Sliding thumb */}
      <motion.span
        className="absolute rounded-full pointer-events-none"
        animate={{ x: dark ? 26 : 0 }}
        transition={{ type: "spring", stiffness: 480, damping: 30 }}
        style={{
          width: 22,
          height: 22,
          top: 2,
          left: 3,
          background: dark ? "var(--c-accent)" : "#FCD34D",
          borderRadius: "50%",
          boxShadow: dark
            ? "0 0 8px rgba(59,130,246,0.45)"
            : "0 0 8px rgba(251,191,36,0.5)",
        }}
      />
    </motion.button>
  );
}
