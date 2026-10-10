import { useAuth } from "@/features/system/context/AuthContext";
import DashboardGerencia from "@/features/system/pages/dashboards/DashboardGerente";
import DashboardEspecialista from "@/features/system/pages/dashboards/DashboardEspecialista";
import DashboardArchivo from "@/features/system/pages/dashboards/DashboardArchivo";

/**
 * El dashboard se selecciona según el rol (la navegación y las acciones
 * también cambian). Mismo lenguaje visual para todos: lo que cambia es la
 * información, el contexto y los permisos.
 *   - Gerencia / Gerencia administrativa → panel de gestión.
 *   - Especialista → sus proyectos y tareas.
 *   - Archivo → documentación (bitácoras, actas, ayudas de memoria).
 */
export default function Dashboard() {
  const { role } = useAuth();

  if (role?.key === "ESPECIALISTA") return <DashboardEspecialista />;
  if (role?.key === "ARCHIVO") return <DashboardArchivo />;
  // GERENCIA y GERENCIA_ADM comparten el panel de gestión.
  return <DashboardGerencia />;
}
