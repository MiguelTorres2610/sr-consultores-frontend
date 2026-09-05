import { motion } from "framer-motion";
import { C } from "../../theme/tokens";
import { FadeUp } from "../../components/animations/FadeUp";
import { SectionLabel } from "../../components/layout/SectionLabel";
import { SERVICES } from "../../data/services";

export function Services() {
  return (
    <section id="servicios" className="py-28" style={{ background: C.bg }}>
      <div className="max-w-7xl mx-auto px-6">
        <FadeUp className="text-center mb-14">
          <SectionLabel>Nuestros Servicios</SectionLabel>
          <h2
            className="font-display text-4xl lg:text-5xl font-bold mb-5"
            style={{ color: C.text1 }}
          >
            Soluciones técnicas integrales
          </h2>
          <p className="max-w-xl mx-auto leading-relaxed" style={{ color: C.text2 }}>
            Integramos diferentes especialidades técnicas para ofrecer soluciones
            completas, confiables y adaptadas a cada proyecto.
          </p>
        </FadeUp>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICES.map((s, i) => (
            <FadeUp key={s.title} delay={i * 0.1}>
              <motion.div
                whileHover={{
                  y: -6,
                  boxShadow: `0 24px 60px rgba(59,130,246,0.12)`,
                  borderColor: C.borderHover,
                }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="h-full rounded-2xl p-7 flex flex-col cursor-default"
                style={{
                  background: C.surface,
                  border: `1px solid ${C.border}`,
                }}
              >
                <motion.div
                  whileHover={{ background: C.accent }}
                  transition={{ duration: 0.2 }}
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-6 flex-shrink-0"
                  style={{ background: C.surface2, color: C.accentLight }}
                >
                  {s.icon}
                </motion.div>
                <h3
                  className="font-display text-base font-bold mb-3 leading-tight"
                  style={{ color: C.text1 }}
                >
                  {s.title}
                </h3>
                <p className="text-sm mb-5 leading-relaxed" style={{ color: C.text3 }}>
                  {s.desc}
                </p>
                <ul className="mt-auto space-y-2">
                  {s.items.map((item, j) => (
                    <li key={j} className="flex items-start gap-2 text-xs" style={{ color: C.text2 }}>
                      <div
                        className="mt-1.5 w-1 h-1 rounded-full flex-shrink-0"
                        style={{ background: C.accent }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
