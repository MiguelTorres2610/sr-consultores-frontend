import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Sidebar from "@/features/system/components/layout/Sidebar";
import Header from "@/features/system/components/layout/Header";
import Login from "@/features/system/pages/Login";
import Dashboard from "@/features/system/pages/Dashboard";
import Projects from "@/features/system/pages/Projects";
import ProjectDetail from "@/features/system/pages/ProjectDetail";
import Tasks from "@/features/system/pages/Tasks";
import Calendar from "@/features/system/pages/Calendar";
import Reports from "@/features/system/pages/Reports";
import {
  Logs, Minutes, Emails, Files,
  Meetings, FieldVisits,
  Workload, Analytics,
  Users, Roles, Settings,
} from "@/features/system/pages/SimplePages";
import { AuthProvider, useAuth } from "@/features/system/context/AuthContext";

function SystemAppInner() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex h-screen bg-[#F5F7FA] overflow-hidden">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <Routes>
              <Route index element={<Dashboard />} />
              <Route path="projects" element={<Projects />} />
              <Route path="projects/:id" element={<ProjectDetail />} />
              <Route path="tasks" element={<Tasks />} />
              <Route path="tasks/:id" element={<Tasks />} />
              <Route path="calendar" element={<Calendar />} />
              <Route path="reports" element={<Reports />} />
              <Route path="logs" element={<Logs />} />
              <Route path="minutes" element={<Minutes />} />
              <Route path="emails" element={<Emails />} />
              <Route path="files" element={<Files />} />
              <Route path="meetings" element={<Meetings />} />
              <Route path="fieldvisits" element={<FieldVisits />} />
              <Route path="workload" element={<Workload />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="users" element={<Users />} />
              <Route path="roles" element={<Roles />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/app" replace />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default function SystemApp() {
  return (
    <AuthProvider>
      <SystemAppInner />
    </AuthProvider>
  );
}
