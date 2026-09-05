import { motion } from "framer-motion";
import { C } from "../../theme/tokens";
import { FadeUp } from "../../components/animations/FadeUp";
import { SectionLabel } from "../../components/layout/SectionLabel";

export function MissionVision() {
  return (
    <section
      id="mision"
      className="py-28 relative overflow-hidden"
      style={{ background: C.bg }}
    >
      {/* Background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(37,99,235,0.06) 0%, transparent 70%)",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6">
        <FadeUp className="text-center mb-16">
          <SectionLabel>Nuestro Propósito</SectionLabel>
          <h2
            className="font-display text-4xl lg:text-5xl font-bold"
            style={{ color: C.text1 }}
          >
            Misión & Visión
          </h2>
        </FadeUp>

        <div className="grid lg:grid-cols-2 gap-6 mb-10">
          {[
            {
              tag: "Misión",
              icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.accentLight} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
                </svg>
              ),
              text: "Brindar soluciones integrales en ingeniería civil, garantizando eficiencia, sostenibilidad y cumplimiento de estándares de calidad adaptadas a las necesidades de cada cliente y entorno.",
              accent: C.accentLight,
            },
            {
              tag: "Visión",
              icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>
                </svg>
              ),
              text: "Ser una firma referente en ingeniería sanitaria y civil a nivel nacional y regional, reconocida por la excelencia técnica, la innovación y el compromiso con el desarrollo sostenible.",
              accent: "#93C5FD",
            },
          ].map((v, i) => (
            <FadeUp key={v.tag} delay={i * 0.15}>
              <motion.div
                whileHover={{ boxShadow: `0 20px 60px rgba(59,130,246,0.1)`, borderColor: C.borderHover }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl p-8 h-full"
                style={{ background: C.surface, border: `1px solid ${C.border}` }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: "rgba(59,130,246,0.12)" }}
                  >
                    {v.icon}
                  </div>
                  <h3
                    className="font-display text-lg font-bold"
                    style={{ color: v.accent }}
                  >
                    {v.tag}
                  </h3>
                </div>
                <p className="text-base leading-relaxed" style={{ color: C.text2 }}>
                  {v.text}
                </p>
              </motion.div>
            </FadeUp>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Eficiencia", desc: "Resultados óptimos con los recursos disponibles" },
            { label: "Sostenibilidad", desc: "Soluciones que respetan el entorno" },
            { label: "Rigor técnico", desc: "Altos estándares en cada proyecto" },
            { label: "Confiabilidad", desc: "Cumplimiento y transparencia garantizados" },
          ].map((v, i) => (
            <FadeUp key={v.label} delay={0.3 + i * 0.08}>
              <motion.div
                whileHover={{ borderColor: "rgba(59,130,246,0.2)", background: "rgba(59,130,246,0.05)" }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl p-5 text-center"
                style={{ background: C.surface, border: `1px solid ${C.border}` }}
              >
                <div
                  className="font-display font-bold text-sm mb-1.5"
                  style={{ color: C.accentLight }}
                >
                  {v.label}
                </div>
                <div className="text-xs leading-snug" style={{ color: C.text3 }}>
                  {v.desc}
                </div>
              </motion.div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
