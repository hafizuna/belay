import { api } from "@/lib/api";
import type { AboutContent, ContactContent, HomeContent } from "@/types/cms";

export async function getPageContent<T>(slug: string): Promise<T> {
  const { content } = await api<{ content: T }>(`/api/pages/${slug}`);
  return content;
}

export async function updatePageContent<T>(slug: string, content: T): Promise<T> {
  const res = await api<{ content: T }>(`/api/pages/${slug}`, {
    method: "PUT",
    body: JSON.stringify({ content }),
  });
  return res.content;
}

export type { HomeContent, AboutContent, ContactContent };

export async function getHomeContent() {
  return getPageContent<HomeContent>("home");
}

export async function getAboutContent() {
  return getPageContent<AboutContent>("about");
}

export async function getContactContent() {
  return getPageContent<ContactContent>("contact");
}
