import type { SiteSettings } from "@prisma/client";

export interface SettingsDto {
  displayName: string;
  title: string;
  bio: string;
  photo: string;
  phone: string;
  whatsapp: string;
  telegram: string;
  email: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  tiktok: string;
  areasServed: string;
  logo: string;
  favicon: string;
  colorPrimary: string;
  colorPrimaryDark: string;
  colorInk: string;
  colorBackground: string;
  colorForeground: string;
  colorMuted: string;
  colorSurface: string;
  colorBorder: string;
  colorWhatsapp: string;
  colorTelegram: string;
  colorSuccess: string;
  colorWarning: string;
  colorSold: string;
}

const DEFAULTS = {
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
};

export function toSettingsDto(s: SiteSettings): SettingsDto {
  return {
    displayName: s.displayName,
    title: s.title,
    bio: s.bio ?? "",
    photo: s.photo ?? "",
    phone: s.phone ?? "",
    whatsapp: s.whatsapp ?? "",
    telegram: s.telegram ?? "",
    email: s.email ?? "",
    facebook: s.facebook ?? "",
    instagram: s.instagram ?? "",
    linkedin: s.linkedin ?? "",
    tiktok: s.tiktok ?? "",
    areasServed: s.areasServed ?? "",
    logo: s.logo ?? "",
    favicon: s.favicon ?? "",
    colorPrimary: s.colorPrimary || DEFAULTS.colorPrimary,
    colorPrimaryDark: s.colorPrimaryDark || DEFAULTS.colorPrimaryDark,
    colorInk: s.colorInk || DEFAULTS.colorInk,
    colorBackground: s.colorBackground || DEFAULTS.colorBackground,
    colorForeground: s.colorForeground || DEFAULTS.colorForeground,
    colorMuted: s.colorMuted || DEFAULTS.colorMuted,
    colorSurface: s.colorSurface || DEFAULTS.colorSurface,
    colorBorder: s.colorBorder || DEFAULTS.colorBorder,
    colorWhatsapp: s.colorWhatsapp || DEFAULTS.colorWhatsapp,
    colorTelegram: s.colorTelegram || DEFAULTS.colorTelegram,
    colorSuccess: s.colorSuccess || DEFAULTS.colorSuccess,
    colorWarning: s.colorWarning || DEFAULTS.colorWarning,
    colorSold: s.colorSold || DEFAULTS.colorSold,
  };
}
