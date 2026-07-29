import { api, setToken, getToken } from "@/lib/api";
import { store } from "./store";

export const DEMO_CREDENTIALS = {
  email: "admin@belayhomes.et",
  password: "belay2026",
};

export async function login(email: string, password: string): Promise<{ email: string }> {
  const { token, email: userEmail } = await api<{ token: string; email: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(token);
  const session = { email: userEmail };
  store.setSession(session);
  return session;
}

export async function logout(): Promise<void> {
  setToken(null);
  store.setSession(null);
}

export async function restoreSession(): Promise<{ email: string } | null> {
  if (!getToken()) {
    store.setSession(null);
    return null;
  }
  try {
    const { session } = await api<{ session: { email: string } | null }>("/api/auth/session");
    store.setSession(session);
    return session;
  } catch {
    setToken(null);
    store.setSession(null);
    return null;
  }
}

export function getSession() {
  return store.getState().session;
}
