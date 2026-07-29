import { api } from "@/lib/api";
import type { Settings } from "@/types/cms";
import { store } from "./store";

export async function getSettings(): Promise<Settings> {
  const settings = await api<Settings>("/api/settings");
  store.setSettings(settings);
  return settings;
}

export async function updateSettings(data: Settings): Promise<Settings> {
  const settings = await api<Settings>("/api/settings", { method: "PUT", body: JSON.stringify(data) });
  store.setSettings(settings);
  return settings;
}
