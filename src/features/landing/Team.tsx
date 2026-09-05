import { motion } from "framer-motion";
import { C } from "../../theme/tokens";
import { FadeUp } from "../../components/animations/FadeUp";
import { SectionLabel } from "../../components/layout/SectionLabel";
import { SPECIALTIES } from "../../data/specialties";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

export function Team() {
  return (
    <section id="equipo" className="py-28" style={{ background: C.surface }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          <div>
            <FadeUp>
              <SectionLabel>Equipo</SectionLabel>
              <h2
                className="font-display text-4xl lg:text-5xl font-bold leading-tight mb-7"
                style={{ color: C.text1 }}
              >
                Especialistas en cada disciplina técnica
              </h2>
              <p className="leading-relaxed mb-10" style={{ color: C.text2 }}>
                Contamos con un equipo multidisciplinario que integra diferentes
                especialidades técnicas para ofrecer soluciones completas e
                integrales. Trabajamos bajo altos estándares, asegurando que cada
                proyecto cumpla con criterios de eficiencia, seguridad y
                sostenibilidad.
              </p>
            </FadeUp>

            <FadeUp delay={0.15}>
              <motion.div
                whileHover={{ boxShadow: `0 16px 50px rgba(59,130,246,0.1)`, borderColor: C.borderHover }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl p-6"
                style={{ background: C.bg, border: `1px solid ${C.border}` }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center font-display font-bold text-sm flex-shrink-0"
                    style={{ background: "rgba(59,130,246,0.15)", color: C.accentLight }}
                  >
                    SR
                  </div>
                  <div>
                    <div className="font-display font-bold text-base mb-0.5" style={{ color: C.text1 }}>
                      Sergio Rubi Sequeira
                    </div>
                    <div className="text-sm font-semibold mb-1" style={{ color: C.accentLight }}>
                      Gerencia General
                    </div>
                    <div className="text-sm" style={{ color: C.text2 }}>
                      Ingeniero civil — especialista en ingeniería sanitaria
                    </div>
                  </div>
                </div>
              </motion.div>
            </FadeUp>
          </div>

          <div>
            <FadeUp delay={0.1}>
              <div className="text-[10px] font-bold tracking-[0.22em] uppercase mb-5 pl-1" style={{ color: C.text3 }}>
                Especialidades del equipo
              </div>
              <div className="space-y-2.5">
                {SPECIALTIES.map((s, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.07, ease }}
                    whileHover={{ x: 4, borderColor: C.borderHover }}
                    className="flex items-center gap-4 p-4 rounded-xl cursor-default"
                    style={{
                      background: i === 0 ? "rgba(59,130,246,0.1)" : C.bg,
                      border: `1px solid ${i === 0 ? "rgba(59,130,246,0.2)" : C.border}`,
                    }}
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{
                        background: i === 0 ? C.accent : "rgba(59,130,246,0.08)",
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={i === 0 ? "#fff" : C.accentLight} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 13l4 4L19 7"/>
                      </svg>
                    </div>
                    <span
                      className="font-display font-medium text-sm"
                      style={{ color: i === 0 ? C.text1 : C.text2 }}
                    >
                      {s}
                    </span>
                  </motion.div>
                ))}
              </div>
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  );
}
