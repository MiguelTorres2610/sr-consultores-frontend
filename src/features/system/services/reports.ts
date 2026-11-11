import { apiGet, apiPost, apiPatch } from "./api";

export type Report = {
  id: number;
  nombre: string;
  status: "borrador" | "en_revision" | "aprobado";
  version: string;
  proyectoId: number;
  responsableId: number;
  proyecto: { id: number; nombre: string };
  responsable: { id: number; nombre: string; correo: string };
  reviewStatus?: "pendiente" | "aprobada" | "rechazada";
};

export type ReportVersion = {
  id: number;
  numeroVersion: string;
  fechaMovimiento: string;
  status: "vigente" | "reemplazada";
  urlArchivo?: string;
  comentarios?: string;
  autorId: number;
  autor: { id: number; nombre: string };
};

export type ReportReview = {
  id: number;
  informeId: number;
  revisorId: number;
  revisor: { id: number; nombre: string };
  fechaRevision: string;
  observaciones?: string;
  status: "pendiente" | "aprobada" | "rechazada";
};

export async function listReports(filters?: {
  proyectoId?: number;
  status?: string;
}): Promise<Report[]> {
  const params = new URLSearchParams();
  if (filters?.proyectoId) params.set("proyectoId", String(filters.proyectoId));
  if (filters?.status) params.set("status", filters.status);
  const qs = params.toString() ? `?${params.toString()}` : "";
  return apiGet(`/reports${qs}`);
}

export async function getReport(id: number): Promise<Report & {
  versiones: ReportVersion[];
  revisiones: ReportReview[];
}> {
  return apiGet(`/reports/${id}`);
}

export async function createReport(body: {
  nombre: string;
  proyectoId: number;
  responsableId: number;
}): Promise<Report> {
  return apiPost("/reports", body);
}

export async function sendToReview(informeId: number): Promise<{ mensaje: string }> {
  return apiPatch(`/reports/${informeId}/enviar-revision`, {});
}

export async function approveReport(informeId: number): Promise<{ mensaje: string }> {
  return apiPatch(`/reports/${informeId}/aprobar`, {});
}

export async function createReview(body: {
  informeId: number;
  observaciones?: string;
  status: "pendiente" | "aprobada" | "rechazada";
}): Promise<ReportReview> {
  return apiPost("/report-reviews", body);
}

export async function attendReview(reviewId: number): Promise<{ mensaje: string }> {
  return apiPatch(`/report-reviews/${reviewId}/atender`, {});
}

export async function createReportVersion(body: {
  informeId: number;
  numeroVersion: string;
  comentarios?: string;
  urlArchivo?: string;
  autorId: number;
}): Promise<ReportVersion> {
  return apiPost("/report-versions", body);
}
