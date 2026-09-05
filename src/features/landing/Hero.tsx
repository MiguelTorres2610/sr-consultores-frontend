import { motion } from "framer-motion";
import { C } from "../../theme/tokens";
import { SectionLabel } from "../../components/layout/SectionLabel";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

export function Hero() {
  return (
    <section
      id="inicio"
      className="relative min-h-screen flex flex-col justify-center overflow-hidden"
      style={{ background: C.bg }}
    >
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1783393208952-5cf06f930c42?w=1920&h=1080&fit=crop&auto=format"
          alt="Instalaciones de ingeniería"
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, rgba(7,13,27,0.97) 45%, rgba(7,13,27,0.75) 75%, rgba(7,13,27,0.55) 100%)",
          }}
        />
        {/* Radial blue glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 10% 60%, rgba(37,99,235,0.14) 0%, transparent 70%)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-16 w-full">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease }}
          >
            <SectionLabel>Ingeniería civil · Ingeniería sanitaria</SectionLabel>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.35, ease }}
            className="font-display font-bold leading-[1.06] mb-6"
            style={{ color: "#EEF2FF", fontSize: "clamp(2.8rem, 6vw, 5rem)" }}
          >
            SR{" "}
            <span
              style={{
                background: `linear-gradient(135deg, ${C.accentLight} 0%, #93C5FD 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Consultores
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease }}
            className="text-xl lg:text-2xl font-light leading-relaxed mb-3"
            style={{ color: "rgba(238,242,255,0.82)" }}
          >
            Soluciones técnicas eficientes, sostenibles y confiables
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.65, ease }}
            className="text-base leading-relaxed mb-10"
            style={{ color: "rgba(148,163,184,0.9)" }}
          >
            Su aliado estratégico en proyectos de ingeniería.
            <br className="hidden sm:block" />
            Más de 15 años desarrollando infraestructura de alta calidad.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.78, ease }}
            className="flex flex-wrap gap-4"
          >
            <motion.a
              href="#nosotros"
              whileHover={{ scale: 1.03, boxShadow: `0 0 28px rgba(59,130,246,0.3)` }}
              whileTap={{ scale: 0.97 }}
              className="px-8 py-3.5 text-sm font-semibold rounded-full transition-colors"
              style={{ background: C.accent, color: "#fff" }}
            >
              Conocer más
            </motion.a>
            <motion.a
              href="#servicios"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="px-8 py-3.5 text-sm font-medium rounded-full transition-all"
              style={{
                border: `1px solid rgba(148,174,255,0.2)`,
                color: C.text2,
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(148,174,255,0.4)";
                (e.currentTarget as HTMLElement).style.color = C.text1;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(148,174,255,0.2)";
                (e.currentTarget as HTMLElement).style.color = C.text2;
              }}
            >
              Nuestros servicios
            </motion.a>
          </motion.div>
        </div>
      </div>

      {/* Stats strip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1, ease }}
        className="relative z-10 mt-auto"
        style={{ borderTop: `1px solid ${C.border}`, background: "rgba(7,13,27,0.65)", backdropFilter: "blur(12px)" }}
      >
        <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { value: "15+", label: "Años de experiencia" },
            { value: "Público", label: "y sector privado" },
            { value: "5", label: "Especialidades técnicas" },
            { value: "4", label: "Líneas de servicio" },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <div
                className="font-display text-2xl font-bold mb-0.5"
                style={{ color: C.accentLight }}
              >
                {s.value}
              </div>
              <div className="text-xs" style={{ color: C.text3 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
