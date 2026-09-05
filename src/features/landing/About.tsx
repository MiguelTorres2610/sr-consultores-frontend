import { C } from "../../theme/tokens";
import { FadeUp } from "../../components/animations/FadeUp";
import { FadeIn } from "../../components/animations/FadeIn";
import { SectionLabel } from "../../components/layout/SectionLabel";

export function About() {
  return (
    <section id="nosotros" className="py-28" style={{ background: C.surface }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <FadeUp>
              <SectionLabel>Quiénes Somos</SectionLabel>
              <h2
                className="font-display text-4xl lg:text-5xl font-bold leading-tight mb-7"
                style={{ color: C.text1 }}
              >
                Firma especializada en ingeniería civil y sanitaria
              </h2>
            </FadeUp>
            <FadeUp delay={0.1}>
              <p className="text-lg leading-relaxed mb-5" style={{ color: "rgba(148,163,184,0.9)" }}>
                Somos una firma especializada en consultoría, diseño, supervisión,
                operación y mantenimiento en ingeniería civil, con énfasis en
                ingeniería sanitaria.
              </p>
              <p className="leading-relaxed mb-9" style={{ color: C.text2 }}>
                Con 15 años de experiencia en proyectos de agua potable, saneamiento
                e infraestructura en el sector público y privado. Enfocados en
                brindar soluciones técnicas de alta calidad, adaptadas a cada cliente.
              </p>
            </FadeUp>
            <FadeUp delay={0.2}>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  "Más de 15 años de experiencia",
                  "Equipo multidisciplinario",
                  "Sector público y privado",
                  "Soluciones sostenibles",
                  "Alto rigor técnico",
                  "Ingeniería sanitaria especializada",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(59,130,246,0.15)" }}
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={C.accentLight} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 13l4 4L19 7"/>
                      </svg>
                    </div>
                    <span className="text-sm" style={{ color: C.text2 }}>{item}</span>
                  </li>
                ))}
              </ul>
            </FadeUp>
          </div>

          <FadeIn delay={0.15}>
            <div className="relative space-y-4">
              <div className="rounded-2xl overflow-hidden" style={{ height: 280, background: C.bg }}>
                <img
                  src="https://images.unsplash.com/photo-1651195297119-afc97f14a40d?w=800&h=500&fit=crop&auto=format"
                  alt="Equipo de ingeniería civil en obra"
                  className="w-full h-full object-cover"
                  style={{ opacity: 0.85 }}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div
                  className="rounded-2xl overflow-hidden"
                  style={{ height: 160, background: C.bg }}
                >
                  <img
                    src="https://images.unsplash.com/photo-1533077162801-86490c593afb?w=450&h=300&fit=crop&auto=format"
                    alt="Infraestructura de tratamiento de agua"
                    className="w-full h-full object-cover"
                    style={{ opacity: 0.8 }}
                  />
                </div>
                <div
                  className="rounded-2xl flex flex-col items-center justify-center text-center p-6"
                  style={{ background: C.surface2, height: 160, border: `1px solid ${C.border}` }}
                >
                  <div
                    className="font-display text-5xl font-bold mb-2"
                    style={{
                      background: `linear-gradient(135deg, ${C.accentLight}, #93C5FD)`,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    15+
                  </div>
                  <div className="text-xs leading-snug" style={{ color: C.text3 }}>
                    años de<br />experiencia técnica
                  </div>
                </div>
              </div>
              {/* Decorative */}
              <div
                className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full pointer-events-none"
                style={{ background: `radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)` }}
              />
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
