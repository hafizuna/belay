import { api } from "@/lib/api";
import type { Property } from "@/data/properties";

export async function getProperties(params?: {
  type?: string;
  area?: string;
  priceMax?: string;
  featured?: boolean;
}): Promise<Property[]> {
  const search = new URLSearchParams();
  if (params?.type) search.set("type", params.type);
  if (params?.area) search.set("area", params.area);
  if (params?.priceMax) search.set("priceMax", params.priceMax);
  if (params?.featured) search.set("featured", "true");
  const qs = search.toString();
  return api<Property[]>(`/api/properties${qs ? `?${qs}` : ""}`);
}

export async function getPropertyById(id: string): Promise<Property | null> {
  try {
    return await api<Property>(`/api/properties/${id}`);
  } catch {
    return null;
  }
}

export async function createProperty(data: Omit<Property, "id" | "created_at">): Promise<Property> {
  return api<Property>("/api/properties", { method: "POST", body: JSON.stringify(data) });
}

export async function updateProperty(id: string, data: Partial<Property>): Promise<Property | null> {
  try {
    return await api<Property>(`/api/properties/${id}`, { method: "PUT", body: JSON.stringify(data) });
  } catch {
    return null;
  }
}

export async function deleteProperty(id: string): Promise<void> {
  await api<void>(`/api/properties/${id}`, { method: "DELETE" });
}

export async function updatePropertyStatus(id: string, status: Property["status"]): Promise<Property | null> {
  try {
    return await api<Property>(`/api/properties/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  } catch {
    return null;
  }
}
