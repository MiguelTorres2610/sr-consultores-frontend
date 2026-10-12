import { useState } from "react";
import { motion } from "framer-motion";
import Button from "@/features/system/components/ui/Button";
import { useAuth } from "@/features/system/context/AuthContext";
import { useData } from "@/features/system/context/DataContext";

// Un usuario representativo por cada rol del sistema.
// El botón solo rellena el formulario: la contraseña se valida contra el backend.
const DEMO_EMAILS = [
  "gerencia@srconsultores.com",
  "gerencia.adm@srconsultores.com",
  "especialista@srconsultores.com",
  "archivo@srconsultores.com",
];

export default function Login() {
  const { login, loginError } = useAuth();
  const { state } = useData();
  const { users, roles } = state;
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(users[0]?.id ?? "");
  const [email, setEmail] = useState(users[0]?.email ?? "");
  const [password, setPassword] = useState(users[0]?.password ?? "");

  const demoCredentials = users
    .filter((u) => DEMO_EMAILS.includes(u.email))
    .map((u) => ({ user: u, role: roles.find((r) => r.id === u.roleId) }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await login(email, password);
    setLoading(false);
  }

  function handleDemoClick(userId: string) {
    const user = users.find((u) => u.id === userId);
    if (user) {
      setSelectedUser(user.id);
      setEmail(user.email);
      setPassword(user.password);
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

              {loginError && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-100"
                >
                  <svg className="w-4 h-4 text-red-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm text-red-700">{loginError}</p>
                </motion.div>
              )}
            </form>

            {/* Demo credentials */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Credenciales de demostración</p>
              <div className="space-y-2">
                {demoCredentials.map(({ user: cred, role }) => {
                  const isSelected = selectedUser === cred.id;
                  return (
                    <button
                      key={cred.id}
                      type="button"
                      onClick={() => handleDemoClick(cred.id)}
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
                        {cred.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700 truncate">{role?.name} · {cred.name}</p>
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
