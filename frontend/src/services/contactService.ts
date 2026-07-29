import { api } from "@/lib/api";

export async function submitContact(data: {
  name: string;
  phone: string;
  email?: string;
  interest?: string;
  message?: string;
  propertyId?: string;
}): Promise<void> {
  await api("/api/contact", { method: "POST", body: JSON.stringify(data) });
}
