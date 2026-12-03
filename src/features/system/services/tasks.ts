import { apiGet, apiPost, apiPatch, apiDelete } from "./api";

export type Task = {
  id: number;
  titulo: string;
  descripcion?: string;
  fechaLimite?: string;
  proyectoId: number;
  responsableId?: number;
  priority: "critica" | "alta" | "media" | "baja";
  status: "asignada" | "activa" | "en_progreso" | "en_revision" | "finalizada";
  proyecto?: { id: number; nombre: string };
  responsable?: { id: number; nombre: string; correo: string };
};

type TaskFilters = {
  proyectoId?: number;
  status?: string;
};

export async function listTasks(filtros?: TaskFilters): Promise<Task[]> {
  const params = new URLSearchParams();
  if (filtros?.proyectoId) params.set("proyectoId", String(filtros.proyectoId));
  if (filtros?.status) params.set("status", filtros.status);
  const qs = params.toString() ? `?${params.toString()}` : "";
  return apiGet(`/tasks${qs}`);
}

export async function getTask(id: number): Promise<Task> {
  return apiGet(`/tasks/${id}`);
}

export async function createTask(body: {
  titulo: string;
  descripcion?: string;
  fechaLimite?: string;
  proyectoId: number;
  responsableId?: number;
  priority?: Task["priority"];
  status?: Task["status"];
}): Promise<Task> {
  return apiPost("/tasks", body);
}

export async function updateTask(id: number, body: {
  titulo?: string;
  descripcion?: string;
  fechaLimite?: string;
  proyectoId?: number;
  responsableId?: number;
  priority?: Task["priority"];
  status?: Task["status"];
}): Promise<Task> {
  return apiPatch(`/tasks/${id}`, body);
}

export async function deleteTask(id: number): Promise<{ mensaje: string }> {
  return apiDelete(`/tasks/${id}`);
}

export async function restoreTask(id: number): Promise<{ mensaje: string }> {
  return apiPatch(`/tasks/${id}/restore`, {});
}
