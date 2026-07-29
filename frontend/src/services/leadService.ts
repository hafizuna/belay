import { api } from "@/lib/api";
import type { Inquiry, InquiryStatus, Lead, LeadSource } from "@/types/cms";

export async function submitInquiry(data: {
  name: string;
  phone: string;
  email?: string;
  message?: string;
  propertyId: string;
}): Promise<Inquiry> {
  return api<Inquiry>("/api/inquiries", { method: "POST", body: JSON.stringify(data) });
}

export async function getLeads(q?: string): Promise<Lead[]> {
  const qs = q ? `?q=${encodeURIComponent(q)}` : "";
  return api<Lead[]>(`/api/leads${qs}`);
}

export async function getLead(id: number): Promise<Lead> {
  return api<Lead>(`/api/leads/${id}`);
}

export async function createLead(data: {
  name: string;
  phone: string;
  email?: string;
  source?: LeadSource;
  notes?: string;
  propertyId?: string;
  message?: string;
}): Promise<{ lead: Lead; inquiry: Inquiry | null }> {
  return api("/api/leads", { method: "POST", body: JSON.stringify(data) });
}

export async function updateLead(
  id: number,
  data: Partial<{ name: string; email: string; notes: string; source: LeadSource }>,
): Promise<Lead> {
  return api<Lead>(`/api/leads/${id}`, { method: "PATCH", body: JSON.stringify(data) });
}

export async function getInquiries(params?: {
  status?: string;
  propertyId?: string;
  followUpDays?: number;
}): Promise<Inquiry[]> {
  const search = new URLSearchParams();
  if (params?.status) search.set("status", params.status);
  if (params?.propertyId) search.set("propertyId", params.propertyId);
  if (params?.followUpDays) search.set("followUpDays", String(params.followUpDays));
  const qs = search.toString();
  return api<Inquiry[]>(`/api/inquiries${qs ? `?${qs}` : ""}`);
}

export async function getPropertyInquiries(propertyId: string): Promise<Inquiry[]> {
  return api<Inquiry[]>(`/api/properties/${propertyId}/inquiries`);
}

export async function updateInquiry(
  id: number,
  data: Partial<{ status: InquiryStatus; notes: string; lastContactedAt: string | null }>,
): Promise<Inquiry> {
  return api<Inquiry>(`/api/inquiries/${id}`, { method: "PATCH", body: JSON.stringify(data) });
}
