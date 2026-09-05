import { motion } from "framer-motion";
import { C } from "../../theme/tokens";
import { FadeUp } from "../../components/animations/FadeUp";
import { FadeIn } from "../../components/animations/FadeIn";
import { SectionLabel } from "../../components/layout/SectionLabel";
import { PROJECTS } from "../../data/projects";

export function Projects() {
  return (
    <section id="proyectos" className="py-28" style={{ background: C.surface }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-5 gap-14 items-start">
          <div className="lg:col-span-2">
            <FadeUp>
              <SectionLabel>Experiencia</SectionLabel>
              <h2
                className="font-display text-4xl font-bold leading-tight mb-6"
                style={{ color: C.text1 }}
              >
                Proyectos destacados
              </h2>
              <p className="leading-relaxed mb-10" style={{ color: C.text2 }}>
                Trabajamos bajo altos estándares técnicos, asegurando que cada
                proyecto cumpla con criterios de eficiencia, seguridad y
                sostenibilidad.
              </p>
            </FadeUp>
            <FadeIn delay={0.2}>
              <div className="rounded-2xl overflow-hidden mb-4" style={{ height: 220, background: C.bg }}>
                <img
                  src="https://images.unsplash.com/photo-1533163238111-4a7ced54f2e4?w=700&h=420&fit=crop&auto=format"
                  alt="Vista aérea de infraestructura de tratamiento"
                  className="w-full h-full object-cover"
                  style={{ opacity: 0.8 }}
                />
              </div>
              <div className="rounded-2xl overflow-hidden" style={{ height: 140, background: C.bg }}>
                <img
                  src="https://images.unsplash.com/photo-1542621334-a254cf47733d?w=700&h=280&fit=crop&auto=format"
                  alt="Planos técnicos de ingeniería"
                  className="w-full h-full object-cover"
                  style={{ opacity: 0.7 }}
                />
              </div>
            </FadeIn>
          </div>

          <div className="lg:col-span-3 space-y-3">
            {PROJECTS.map((p, i) => (
              <FadeUp key={i} delay={i * 0.08}>
                <motion.div
                  whileHover={{
                    x: 6,
                    borderColor: C.borderHover,
                    boxShadow: `0 8px 32px rgba(59,130,246,0.08)`,
                  }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="flex gap-5 p-5 rounded-2xl cursor-default"
                  style={{ background: C.bg, border: `1px solid ${C.border}` }}
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center font-display text-xs font-bold flex-shrink-0 mt-0.5"
                    style={{ background: "rgba(59,130,246,0.12)", color: C.accentLight }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div>
                    <h3
                      className="font-display font-semibold text-sm leading-snug mb-2"
                      style={{ color: C.text1 }}
                    >
                      {p.title}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full tracking-wider uppercase"
                        style={{
                          background: "rgba(59,130,246,0.1)",
                          color: C.accentLight,
                          border: `1px solid rgba(59,130,246,0.15)`,
                        }}
                      >
                        {p.sector}
                      </span>
                      <span className="text-[10px]" style={{ color: C.text3 }}>{p.year}</span>
                    </div>
                  </div>
                </motion.div>
              </FadeUp>
            ))}

            <FadeUp delay={0.45}>
              <div
                className="mt-2 p-6 rounded-2xl"
                style={{ background: "rgba(59,130,246,0.06)", border: `1px solid rgba(59,130,246,0.12)` }}
              >
                <p className="text-sm leading-relaxed" style={{ color: C.text2 }}>
                  <span style={{ color: C.accentLight, fontWeight: 600 }}>SR Consultores</span> —
                  Su aliado estratégico en el desarrollo de proyectos de ingeniería civil
                  y sanitaria. Soluciones técnicas confiables y adaptadas al entorno.
                </p>
              </div>
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  );
}
