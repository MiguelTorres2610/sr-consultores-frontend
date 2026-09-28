import { useAuth } from "@/features/system/context/AuthContext";
import DashboardAdmin from "@/features/system/pages/dashboards/DashboardAdmin";
import DashboardGerente from "@/features/system/pages/dashboards/DashboardGerente";
import DashboardEspecialista from "@/features/system/pages/dashboards/DashboardEspecialista";

/**
 * El dashboard se selecciona según el rol (la navegación y las acciones
 * también cambian). Mismo lenguaje visual para todos: lo que cambia es la
 * información, el contexto y los permisos.
 */
export default function Dashboard() {
  const { role } = useAuth();

  if (role?.key === "ADMIN") return <DashboardAdmin />;
  if (role?.key === "GERENTE") return <DashboardGerente />;
  return <DashboardEspecialista />;
}
