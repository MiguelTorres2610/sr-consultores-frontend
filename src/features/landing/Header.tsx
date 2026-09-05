import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { C } from "../../theme/tokens";
import { ThemeToggle } from "../../theme/ThemeToggle";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const NAV = [
  { label: "Nosotros", href: "#nosotros" },
  { label: "Servicios", href: "#servicios" },
  { label: "Proyectos", href: "#proyectos" },
  { label: "Equipo", href: "#equipo" },
  { label: "Contacto", href: "#contacto" },
];

export function Header({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const scrolledBg = dark
    ? "rgba(7,13,27,0.93)"
    : "rgba(240,244,250,0.96)";

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease }}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        background: scrolled ? scrolledBg : "transparent",
        backdropFilter: scrolled ? "blur(18px)" : "none",
        borderBottom: scrolled ? `1px solid ${C.border}` : "1px solid transparent",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 h-[68px] flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-1.5 group">
          <span
            className="font-display text-xl font-bold tracking-tight transition-colors"
            style={{ color: scrolled ? C.accentLight : "#60A5FA" }}
          >
            SR
          </span>
          <span
            className="font-display text-xl font-semibold tracking-tight"
            style={{ color: scrolled ? C.text1 : "#EEF2FF" }}
          >
            Consultores
          </span>
        </a>

        {/* Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          {NAV.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium transition-colors duration-200"
              style={{ color: C.text2 }}
              onMouseEnter={(e) => (e.currentTarget.style.color = C.text1)}
              onMouseLeave={(e) => (e.currentTarget.style.color = C.text2)}
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Right side: toggle + CTA + discrete login */}
        <div className="hidden lg:flex items-center gap-3">
          <ThemeToggle dark={dark} toggle={toggle} />
          <a
            href="#contacto"
            className="px-5 py-2 text-sm font-semibold rounded-full transition-all duration-200"
            style={{
              background: C.accent,
              color: "#fff",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "#2563EB";
              (e.currentTarget as HTMLElement).style.boxShadow = `0 0 20px ${C.accentGlow}`;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = C.accent;
              (e.currentTarget as HTMLElement).style.boxShadow = "none";
            }}
          >
            Contactar
          </a>
          <a
            href="#login"
            title="Acceso interno"
            className="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-200"
            style={{ color: C.text3 }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = C.text2;
              (e.currentTarget as HTMLElement).style.background = C.surface2;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = C.text3;
              (e.currentTarget as HTMLElement).style.background = "transparent";
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          className="lg:hidden p-2 rounded-lg transition-colors"
          style={{ color: C.text2 }}
          onClick={() => setOpen(!open)}
        >
          {open ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 12h18M3 6h18M3 18h18"/>
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease }}
            className="lg:hidden overflow-hidden"
            style={{ background: C.surface, borderBottom: `1px solid ${C.border}` }}
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {NAV.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="text-base font-medium py-1 transition-colors"
                  style={{ color: C.text2 }}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </a>
              ))}
              <div className="pt-3 flex items-center justify-between border-t" style={{ borderColor: C.border }}>
                <a
                  href="#contacto"
                  className="px-5 py-2.5 text-sm font-semibold rounded-full"
                  style={{ background: C.accent, color: "#fff" }}
                  onClick={() => setOpen(false)}
                >
                  Contactar
                </a>
                <div className="flex items-center gap-3">
                  <ThemeToggle dark={dark} toggle={toggle} />
                  <a href="#login" className="text-xs flex items-center gap-1.5" style={{ color: C.text3 }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                    Acceso
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
