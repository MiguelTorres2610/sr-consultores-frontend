import { C } from "../../theme/tokens";

export function Footer() {
  return (
    <footer style={{ background: "var(--c-bg)", borderTop: `1px solid ${C.border}` }}>
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-4 gap-10 pb-10" style={{ borderBottom: `1px solid ${C.border}` }}>
          <div className="lg:col-span-2">
            <div className="font-display text-xl font-bold mb-3">
              <span style={{ color: C.accentLight }}>SR</span>
              <span style={{ color: C.text1 }}>Consultores</span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs mb-5" style={{ color: C.text3 }}>
              Soluciones técnicas eficientes, sostenibles y confiables en
              ingeniería civil y sanitaria.
            </p>
            <div className="text-[10px] tracking-[0.18em] uppercase" style={{ color: C.text3 }}>
              Diseño · Supervisión · O&M · Asesoría
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold tracking-[0.2em] uppercase mb-5" style={{ color: C.text3 }}>
              Servicios
            </div>
            <ul className="space-y-2.5 text-sm" style={{ color: C.text3 }}>
              {["Diseño", "Supervisión", "Operación y Mantenimiento", "Asesoría Técnica"].map((s) => (
                <li key={s}>
                  <a
                    href="#servicios"
                    className="transition-colors"
                    onMouseEnter={(e) => (e.currentTarget.style.color = C.accentLight)}
                    onMouseLeave={(e) => (e.currentTarget.style.color = C.text3)}
                  >
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="text-[10px] font-bold tracking-[0.2em] uppercase mb-5" style={{ color: C.text3 }}>
              Contacto
            </div>
            <ul className="space-y-2.5 text-sm" style={{ color: C.text3 }}>
              <li>85155362 / 86708313</li>
              <li className="leading-snug">De la iglesia el Carmen,<br />75v al sur</li>
              <li>
                <a
                  href="mailto:sergiorubi13@gmail.com"
                  className="transition-colors"
                  onMouseEnter={(e) => (e.currentTarget.style.color = C.accentLight)}
                  onMouseLeave={(e) => (e.currentTarget.style.color = C.text3)}
                >
                  sergiorubi13@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-xs" style={{ color: C.text3 }}>
            © {new Date().getFullYear()} SR Consultores. Todos los derechos reservados.
          </div>
          <a
            href="#login"
            className="text-xs flex items-center gap-1.5 transition-colors"
            style={{ color: C.text3 }}
            onMouseEnter={(e) => (e.currentTarget.style.color = C.text2)}
            onMouseLeave={(e) => (e.currentTarget.style.color = C.text3)}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            Acceso al sistema interno
          </a>
        </div>
      </div>
    </footer>
  );
}
