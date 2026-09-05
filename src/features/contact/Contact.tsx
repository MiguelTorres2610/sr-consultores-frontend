import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { C } from "../../theme/tokens";
import { FadeUp } from "../../components/animations/FadeUp";
import { SectionLabel } from "../../components/layout/SectionLabel";

export function Contact() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: "", email: "", phone: "", message: "" });
    setTimeout(() => setSent(false), 4000);
  };

  const inputStyle = {
    background: C.surface2,
    border: `1px solid ${C.border}`,
    color: C.text1,
    borderRadius: 12,
  };

  return (
    <section id="contacto" className="py-28" style={{ background: C.bg }}>
      <div className="max-w-7xl mx-auto px-6">
        <FadeUp className="text-center mb-14">
          <SectionLabel>Contacto</SectionLabel>
          <h2
            className="font-display text-4xl lg:text-5xl font-bold mb-5"
            style={{ color: C.text1 }}
          >
            Hablemos de su proyecto
          </h2>
          <p className="max-w-md mx-auto leading-relaxed" style={{ color: C.text2 }}>
            Contáctenos para desarrollar soluciones eficientes y sostenibles para su
            proyecto de ingeniería.
          </p>
        </FadeUp>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Info */}
          <FadeUp delay={0.1} className="lg:col-span-2">
            <div
              className="rounded-2xl p-8 h-full flex flex-col"
              style={{ background: C.surface, border: `1px solid ${C.border}` }}
            >
              <h3 className="font-display text-lg font-bold mb-8" style={{ color: C.accentLight }}>
                Información de contacto
              </h3>
              <div className="space-y-7 flex-1">
                {[
                  {
                    label: "Teléfonos",
                    value: "85155362 / 86708313",
                    icon: (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.accentLight} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 9.71 19.79 19.79 0 0 1 1.61 1.1 2 2 0 0 1 3.6.01h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 7.91a16 16 0 0 0 6.08 6.08l.97-.97a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                      </svg>
                    ),
                  },
                  {
                    label: "Dirección",
                    value: "De la iglesia el Carmen, 75v al sur",
                    icon: (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.accentLight} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                      </svg>
                    ),
                  },
                  {
                    label: "Correo electrónico",
                    value: "sergiorubi13@gmail.com",
                    icon: (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.accentLight} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                      </svg>
                    ),
                  },
                ].map((c) => (
                  <div key={c.label} className="flex items-start gap-4">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(59,130,246,0.1)" }}
                    >
                      {c.icon}
                    </div>
                    <div>
                      <div
                        className="text-[10px] uppercase tracking-[0.15em] mb-0.5"
                        style={{ color: C.text3 }}
                      >
                        {c.label}
                      </div>
                      <div className="text-sm font-medium" style={{ color: C.text1 }}>
                        {c.value}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-10 pt-6" style={{ borderTop: `1px solid ${C.border}` }}>
                <p className="text-xs leading-relaxed" style={{ color: C.text3 }}>
                  Solicite nuestro perfil corporativo completo por correo electrónico.
                </p>
              </div>
            </div>
          </FadeUp>

          {/* Form */}
          <FadeUp delay={0.2} className="lg:col-span-3">
            <div
              className="rounded-2xl p-8"
              style={{ background: C.surface, border: `1px solid ${C.border}` }}
            >
              <AnimatePresence>
                {sent && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="mb-6 p-4 rounded-xl flex items-center gap-3 text-sm font-medium"
                    style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", color: "#4ADE80" }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 13l4 4L19 7"/>
                    </svg>
                    Mensaje enviado. Le contactaremos a la brevedad.
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      className="block text-[11px] font-semibold tracking-wider uppercase mb-2"
                      style={{ color: C.text3 }}
                    >
                      Nombre completo
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Su nombre completo"
                      className="w-full px-4 py-3 text-sm outline-none transition-all"
                      style={inputStyle}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      onFocus={(e) =>
                        ((e.target as HTMLElement).style.borderColor = C.accent)
                      }
                      onBlur={(e) =>
                        ((e.target as HTMLElement).style.borderColor = C.border)
                      }
                    />
                  </div>

                  <div>
                    <label
                      className="block text-[11px] font-semibold tracking-wider uppercase mb-2"
                      style={{ color: C.text3 }}
                    >
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="correo@empresa.com"
                      className="w-full px-4 py-3 text-sm outline-none transition-all"
                      style={inputStyle}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      onFocus={(e) =>
                        ((e.target as HTMLElement).style.borderColor = C.accent)
                      }
                      onBlur={(e) =>
                        ((e.target as HTMLElement).style.borderColor = C.border)
                      }
                    />
                  </div>
                </div>

                <div>
                  <label
                    className="block text-[11px] font-semibold tracking-wider uppercase mb-2"
                    style={{ color: C.text3 }}
                  >
                    Teléfono (opcional)
                  </label>
                  <input
                    type="tel"
                    placeholder="+505 0000 0000"
                    className="w-full px-4 py-3 text-sm outline-none transition-all"
                    style={inputStyle}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    onFocus={(e) =>
                      ((e.target as HTMLElement).style.borderColor = C.accent)
                    }
                    onBlur={(e) =>
                      ((e.target as HTMLElement).style.borderColor = C.border)
                    }
                  />
                </div>

                <div>
                  <label
                    className="block text-[11px] font-semibold tracking-wider uppercase mb-2"
                    style={{ color: C.text3 }}
                  >
                    Descripción del proyecto o consulta
                  </label>
                  <textarea
                    rows={5}
                    required
                    placeholder="Cuéntenos sobre su proyecto de ingeniería..."
                    className="w-full px-4 py-3 text-sm outline-none transition-all resize-none"
                    style={inputStyle}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    onFocus={(e) =>
                      ((e.target as HTMLElement).style.borderColor = C.accent)
                    }
                    onBlur={(e) =>
                      ((e.target as HTMLElement).style.borderColor = C.border)
                    }
                  />
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.01, boxShadow: `0 0 28px rgba(59,130,246,0.28)` }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3.5 font-display font-semibold text-sm rounded-xl transition-colors"
                  style={{ background: C.accent, color: "#fff" }}
                >
                  Enviar consulta
                </motion.button>
              </form>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
