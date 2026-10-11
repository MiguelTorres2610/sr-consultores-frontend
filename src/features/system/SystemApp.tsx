import { useState, type ReactNode } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Sidebar from "@/features/system/components/layout/Sidebar";
import Header from "@/features/system/components/layout/Header";
import RestrictedNotice from "@/features/system/components/access/RestrictedNotice";
import Login from "@/features/system/pages/Login";
import Dashboard from "@/features/system/pages/Dashboard";
import Projects from "@/features/system/pages/Projects";
import ProjectDetail from "@/features/system/pages/ProjectDetail";
import Tasks from "@/features/system/pages/Tasks";
import Calendar from "@/features/system/pages/Calendar";
import Reports from "@/features/system/pages/Reports";
import MeetingDetail from "@/features/system/pages/MeetingDetail";
import Accesses from "@/features/system/pages/Accesses";
import {
  Logs, Minutes, Emails, Files,
  Meetings, FieldVisits,
  Workload, Analytics,
  Users, Roles, Settings,
} from "@/features/system/pages/SimplePages";
import { DataProvider } from "@/features/system/context/DataContext";
import { AuthProvider, useAuth } from "@/features/system/context/AuthContext";
import type { PermissionKey } from "@/features/system/data/types";

/** Protege una ruta: si el rol no tiene el permiso, muestra la explicación. */
function Guard({ permission, children }: { permission?: PermissionKey; children: ReactNode }) {
  const { hasPermission } = useAuth();
  if (permission && !hasPermission(permission)) {
    return <RestrictedNotice permission={permission} />;
  }
  return <>{children}</>;
}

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
              <Route path="projects" element={<Guard permission="PROJECT_VIEW"><Projects /></Guard>} />
              <Route path="projects/:id" element={<Guard permission="PROJECT_VIEW"><ProjectDetail /></Guard>} />
              <Route path="tasks" element={<Guard permission="TASK_VIEW"><Tasks /></Guard>} />
              <Route path="tasks/:id" element={<Guard permission="TASK_VIEW"><Tasks /></Guard>} />
              <Route path="calendar" element={<Guard permission="CALENDAR_VIEW"><Calendar /></Guard>} />
              <Route path="reports" element={<Guard permission="REPORT_VIEW"><Reports /></Guard>} />
              <Route path="logs" element={<Guard permission="LOG_VIEW"><Logs /></Guard>} />
              <Route path="minutes" element={<Guard permission="MINUTE_VIEW"><Minutes /></Guard>} />
              <Route path="emails" element={<Guard permission="EMAIL_VIEW"><Emails /></Guard>} />
              <Route path="files" element={<Guard permission="DOC_VIEW"><Files /></Guard>} />
              <Route path="meetings" element={<Guard permission="MEETING_VIEW"><Meetings /></Guard>} />
              <Route path="meetings/:id" element={<Guard permission="MEETING_VIEW"><MeetingDetail /></Guard>} />
              <Route path="fieldvisits" element={<Guard permission="VISIT_VIEW"><FieldVisits /></Guard>} />
              <Route path="workload" element={<Guard permission="ANALYTICS_VIEW"><Workload /></Guard>} />
              <Route path="analytics" element={<Guard permission="ANALYTICS_VIEW"><Analytics /></Guard>} />
              <Route path="accesses" element={<Guard permission="ACCESS_GRANT"><Accesses /></Guard>} />
              <Route path="users" element={<Guard permission="USER_MANAGE"><Users /></Guard>} />
              <Route path="roles" element={<Guard permission="ROLE_MANAGE"><Roles /></Guard>} />
              <Route path="settings" element={<Guard permission="SETTINGS"><Settings /></Guard>} />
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
    <DataProvider>
      <AuthProvider>
        <SystemAppInner />
      </AuthProvider>
    </DataProvider>
  );
}
