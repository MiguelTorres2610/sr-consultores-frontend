import { useState } from "react";
import { motion } from "framer-motion";
import Button from "@/features/system/components/ui/Button";
import { useAuth } from "@/features/system/context/AuthContext";
import { users, roles } from "@/features/system/data/mockData";

const demoCredentials = [
  { roleId: "role1", email: "carlos@srconsultores.com", password: "admin123", color: "#0EA5E9", icon: "🔵" },
  { roleId: "role2", email: "ana@srconsultores.com", password: "gerente123", color: "#16A34A", icon: "🟢" },
  { roleId: "role3", email: "maria@srconsultores.com", password: "consul123", color: "#F59E0B", icon: "🟡" },
];

export default function Login() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(users[0].id);
  const [email, setEmail] = useState(users[0].email);
  const [password, setPassword] = useState("admin123");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      login(selectedUser);
    }, 1200);
  }

  function handleDemoClick(cred: typeof demoCredentials[number]) {
    const user = users.find((u) => u.email === cred.email);
    if (user) {
      setSelectedUser(user.id);
      setEmail(cred.email);
      setPassword(cred.password);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        {/* Left panel */}
        <div className="bg-[#0F172A] p-10 flex flex-col justify-between hidden md:flex">
          <div>
            <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center font-bold text-white text-lg mb-8">SR</div>
            <h1 className="text-3xl font-bold text-white leading-tight mb-3">SR Consultores</h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Sistema integral de gestión y control de proyectos de consultoría e ingeniería.
            </p>
          </div>
          <div className="space-y-3">
            {["Proyectos y tareas", "Informes y versiones", "Visitas de campo", "Bitácoras y actas"].map((feat) => (
              <div key={feat} className="flex items-center gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                <span className="text-sm text-slate-400">{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div className="p-10 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-1">Iniciar sesión</h2>
              <p className="text-slate-500 text-sm">Ingresa tus credenciales para continuar</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Correo electrónico</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400 bg-slate-50 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Contraseña</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-400 bg-slate-50 transition-all"
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full py-3 justify-center mt-2">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    />
                    Iniciando sesión...
                  </span>
                ) : "Ingresar al sistema"}
              </Button>
            </form>

            {/* Demo credentials */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Credenciales de demostración</p>
              <div className="space-y-2">
                {demoCredentials.map((cred) => {
                  const role = roles.find((r) => r.id === cred.roleId);
                  const isSelected = users.find((u) => u.id === selectedUser)?.email === cred.email;
                  return (
                    <button
                      key={cred.roleId}
                      type="button"
                      onClick={() => handleDemoClick(cred)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all text-left ${
                        isSelected
                          ? "border-sky-300 bg-sky-50 ring-1 ring-sky-200"
                          : "border-slate-100 bg-slate-50 hover:border-slate-200 hover:bg-white"
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-white shrink-0"
                        style={{ background: cred.color }}
                      >
                        {cred.email[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700 truncate">{role?.name}</p>
                        <p className="text-xs text-slate-400 truncate">{cred.email} / {cred.password}</p>
                      </div>
                      {isSelected && (
                        <svg className="w-4 h-4 text-sky-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
