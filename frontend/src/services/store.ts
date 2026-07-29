import { useSyncExternalStore } from "react";
import type { Settings } from "@/types/cms";
import { DEFAULT_BRAND_COLORS } from "@/lib/brandTheme";

type Session = { email: string } | null;

type State = {
  settings: Settings | null;
  session: Session;
  settingsLoaded: boolean;
};

const state: State = {
  settings: null,
  session: null,
  settingsLoaded: false,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export const store = {
  getState: () => state,
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  setSettings: (settings: Settings) => {
    state.settings = settings;
    state.settingsLoaded = true;
    emit();
  },
  setSession: (session: Session) => {
    state.session = session;
    emit();
  },
};

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(state),
    () => selector(state),
  );
}

export const defaultSettings: Settings = {
  displayName: "Belay",
  title: "Real Estate Advisor",
  bio: "",
  photo: "",
  phone: "",
  whatsapp: "",
  telegram: "",
  email: "",
  facebook: "",
  instagram: "",
  linkedin: "",
  tiktok: "",
  areasServed: "",
  logo: "",
  favicon: "",
  ...DEFAULT_BRAND_COLORS,
};
