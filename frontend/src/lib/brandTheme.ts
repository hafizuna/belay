import type { Settings } from "@/types/cms";

/** Default Belay palette — also CSS :root fallbacks before settings load */
export const DEFAULT_BRAND_COLORS = {
  colorPrimary: "#B5502F",
  colorPrimaryDark: "#8F3F24",
  colorInk: "#1F2226",
  colorBackground: "#FBF8F5",
  colorForeground: "#2B2A28",
  colorMuted: "#6B6660",
  colorSurface: "#FFFFFF",
  colorBorder: "#E7E1DA",
  colorWhatsapp: "#25D366",
  colorTelegram: "#229ED9",
  colorSuccess: "#3F8F5F",
  colorWarning: "#C98A2C",
  colorSold: "#8A8580",
} as const;

export type BrandColorKey = keyof typeof DEFAULT_BRAND_COLORS;

export const BRAND_COLOR_FIELDS: {
  key: BrandColorKey;
  label: string;
  hint: string;
}[] = [
  { key: "colorPrimary", label: "Primary", hint: "Buttons, links, accents (e.g. Call button)" },
  { key: "colorPrimaryDark", label: "Primary hover", hint: "Button hover / darker primary" },
  { key: "colorInk", label: "Ink / charcoal", hint: "Dark headers, footers, sidebar" },
  { key: "colorBackground", label: "Page background", hint: "Main site background" },
  { key: "colorForeground", label: "Body text", hint: "Default paragraph text" },
  { key: "colorMuted", label: "Muted text", hint: "Secondary labels and captions" },
  { key: "colorSurface", label: "Surface / cards", hint: "White card and panel backgrounds" },
  { key: "colorBorder", label: "Borders", hint: "Dividers and input borders" },
  { key: "colorWhatsapp", label: "WhatsApp", hint: "WhatsApp buttons and float" },
  { key: "colorTelegram", label: "Telegram", hint: "Telegram buttons and icons" },
  { key: "colorSuccess", label: "Success / Available", hint: "Available status badge" },
  { key: "colorWarning", label: "Warning / Reserved", hint: "Reserved status badge" },
  { key: "colorSold", label: "Sold / neutral", hint: "Sold status badge" },
];

function mixWithWhite(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  return `#${[mix(r), mix(g), mix(b)].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

function withAlpha(hex: string, alpha: number): string {
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${a}`;
}

export function applyBrandTheme(settings: Partial<Settings> | null | undefined) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const c = { ...DEFAULT_BRAND_COLORS, ...pickColors(settings) };

  root.style.setProperty("--primary", c.colorPrimary);
  root.style.setProperty("--primary-dark", c.colorPrimaryDark);
  root.style.setProperty("--primary-foreground", "#FFFCF9");
  root.style.setProperty("--ink", c.colorInk);
  root.style.setProperty("--background", c.colorBackground);
  root.style.setProperty("--foreground", c.colorForeground);
  root.style.setProperty("--muted", mixWithWhite(c.colorBackground, 0.35));
  root.style.setProperty("--muted-foreground", c.colorMuted);
  root.style.setProperty("--surface", c.colorSurface);
  root.style.setProperty("--card", c.colorSurface);
  root.style.setProperty("--card-foreground", c.colorForeground);
  root.style.setProperty("--popover", c.colorSurface);
  root.style.setProperty("--popover-foreground", c.colorForeground);
  root.style.setProperty("--border", c.colorBorder);
  root.style.setProperty("--input", c.colorBorder);
  root.style.setProperty("--ring", withAlpha(c.colorPrimary, 0.6));
  root.style.setProperty("--accent", mixWithWhite(c.colorPrimary, 0.88));
  root.style.setProperty("--accent-foreground", c.colorPrimaryDark);
  root.style.setProperty("--secondary", c.colorInk);
  root.style.setProperty("--secondary-foreground", "#F8F6F3");
  root.style.setProperty("--whatsapp", c.colorWhatsapp);
  root.style.setProperty("--telegram", c.colorTelegram);
  root.style.setProperty("--success", c.colorSuccess);
  root.style.setProperty("--warning", c.colorWarning);
  root.style.setProperty("--sold", c.colorSold);
  root.style.setProperty("--sidebar", c.colorInk);
  root.style.setProperty("--sidebar-foreground", "#F2F0ED");
  root.style.setProperty("--sidebar-primary", c.colorPrimary);
  root.style.setProperty("--sidebar-primary-foreground", "#FFFFFF");
  root.style.setProperty("--sidebar-accent", mixWithBlack(c.colorInk, 0.15));
  root.style.setProperty("--sidebar-accent-foreground", "#F2F0ED");
  root.style.setProperty("--sidebar-border", mixWithBlack(c.colorInk, 0.25));
  root.style.setProperty("--sidebar-ring", withAlpha(c.colorPrimary, 0.6));
}

function mixWithBlack(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const mix = (c: number) => Math.round(c * (1 - amount));
  return `#${[mix(r), mix(g), mix(b)].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

function pickColors(settings: Partial<Settings> | null | undefined) {
  if (!settings) return {};
  const out: Partial<Record<BrandColorKey, string>> = {};
  for (const key of Object.keys(DEFAULT_BRAND_COLORS) as BrandColorKey[]) {
    const v = settings[key];
    if (typeof v === "string" && /^#[0-9A-Fa-f]{6}$/.test(v)) out[key] = v;
  }
  return out;
}

export function setDocumentFavicon(url: string) {
  if (typeof document === "undefined" || !url) return;
  const links = document.querySelectorAll<HTMLLinkElement>("link[rel*='icon']");
  if (links.length === 0) {
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = url;
    document.head.appendChild(link);
    return;
  }
  links.forEach((link) => {
    link.href = url;
  });
}

/** Prefer admin upload, else public/assets/logo.png|jpg */
export function resolveLogoUrl(logo: string | undefined, resolve: (u: string) => string): string | null {
  if (logo) return resolve(logo);
  return null; // BrandLogo tries /assets/logo.png then .jpg
}
