import type { ReactNode } from "react";

interface Service {
  title: string;
  desc: string;
  items: string[];
  icon: ReactNode;
}

export const SERVICES: Service[] = [
  {
    title: "Diseño",
    desc: "Soluciones de ingeniería adaptadas a cada proyecto y entorno.",
    items: ["Sistemas de agua potable y saneamiento", "Redes hidráulicas y drenaje pluvial", "Diseño estructural, eléctrico y arquitectónico"],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
      </svg>
    ),
  },
  {
    title: "Supervisión",
    desc: "Control técnico riguroso en cada etapa de la obra.",
    items: ["Supervisión de obras civiles", "Proyectos de agua y saneamiento", "Instalaciones electromecánicas"],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
      </svg>
    ),
  },
  {
    title: "Operación y Mantenimiento",
    desc: "Garantizamos el funcionamiento continuo y seguro de los sistemas.",
    items: ["PTAR y estaciones de bombeo", "Sistemas de agua potable", "Mantenimiento preventivo y correctivo hidrosanitario"],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
      </svg>
    ),
  },
  {
    title: "Asesoría Técnica",
    desc: "Orientación especializada para decisiones de alto impacto.",
    items: ["Evaluación de impacto ambiental", "Planes de gestión de residuos", "Planes de seguridad y sostenibilidad"],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
        <rect x="9" y="3" width="6" height="4" rx="1.5"/><path d="M9 12h6M9 16h4"/>
      </svg>
    ),
  },
];
