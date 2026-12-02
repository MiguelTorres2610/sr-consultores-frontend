import { useState } from "react";
import { motion } from "framer-motion";
import Button from "@/features/system/components/ui/Button";
import { useNavigate } from "react-router-dom";
import { login, setAuthToken, setCurrentUser } from "@/features/system/services/auth";

interface LoginProps {
  onLogin: () => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("carlos@srconsultores.com");
  const [password, setPassword] = useState("password123");
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { token, user } = await login(email, password);
      setAuthToken(token);
      setCurrentUser(user);
      onLogin();
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al iniciar sesión");
      setLoading(false);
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
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-sm text-red-700">
                {error}
              </div>
            )}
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
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded" />
                  Recordarme
                </label>
                <span className="text-sm text-sky-500 cursor-pointer hover:underline">¿Olvidaste tu contraseña?</span>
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
          </motion.div>
        </div>
      </div>
    </div>
  );
}
