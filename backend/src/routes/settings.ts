import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { toSettingsDto } from "../lib/settingsMapper.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const COLOR_KEYS = [
  "colorPrimary",
  "colorPrimaryDark",
  "colorInk",
  "colorBackground",
  "colorForeground",
  "colorMuted",
  "colorSurface",
  "colorBorder",
  "colorWhatsapp",
  "colorTelegram",
  "colorSuccess",
  "colorWarning",
  "colorSold",
] as const;

function normalizeHex(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const v = value.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(v)) return v.toUpperCase();
  if (/^#[0-9A-Fa-f]{3}$/.test(v)) {
    const [, a, b, c] = v;
    return `#${a}${a}${b}${b}${c}${c}`.toUpperCase();
  }
  return fallback;
}

router.get("/", async (_req, res) => {
  const settings = await prisma.siteSettings.findFirst();
  if (!settings) {
    res.status(404).json({ error: "Settings not found" });
    return;
  }
  res.json(toSettingsDto(settings));
});

router.put("/", requireAuth, async (req, res) => {
  const body = req.body as Record<string, string>;
  const existing = await prisma.siteSettings.findFirst();
  const current = existing ? toSettingsDto(existing) : null;

  const data = {
    displayName: body.displayName ?? "Belay",
    title: body.title ?? "Real Estate Advisor",
    bio: body.bio ?? null,
    photo: body.photo ?? null,
    phone: body.phone ?? null,
    whatsapp: body.whatsapp ?? null,
    telegram: body.telegram ?? null,
    email: body.email ?? null,
    facebook: body.facebook ?? null,
    instagram: body.instagram ?? null,
    linkedin: body.linkedin ?? null,
    tiktok: body.tiktok ?? null,
    areasServed: body.areasServed ?? null,
    logo: body.logo ?? null,
    favicon: body.favicon ?? null,
    colorPrimary: normalizeHex(body.colorPrimary, current?.colorPrimary ?? "#B5502F"),
    colorPrimaryDark: normalizeHex(body.colorPrimaryDark, current?.colorPrimaryDark ?? "#8F3F24"),
    colorInk: normalizeHex(body.colorInk, current?.colorInk ?? "#1F2226"),
    colorBackground: normalizeHex(body.colorBackground, current?.colorBackground ?? "#FBF8F5"),
    colorForeground: normalizeHex(body.colorForeground, current?.colorForeground ?? "#2B2A28"),
    colorMuted: normalizeHex(body.colorMuted, current?.colorMuted ?? "#6B6660"),
    colorSurface: normalizeHex(body.colorSurface, current?.colorSurface ?? "#FFFFFF"),
    colorBorder: normalizeHex(body.colorBorder, current?.colorBorder ?? "#E7E1DA"),
    colorWhatsapp: normalizeHex(body.colorWhatsapp, current?.colorWhatsapp ?? "#25D366"),
    colorTelegram: normalizeHex(body.colorTelegram, current?.colorTelegram ?? "#229ED9"),
    colorSuccess: normalizeHex(body.colorSuccess, current?.colorSuccess ?? "#3F8F5F"),
    colorWarning: normalizeHex(body.colorWarning, current?.colorWarning ?? "#C98A2C"),
    colorSold: normalizeHex(body.colorSold, current?.colorSold ?? "#8A8580"),
  };

  // silence unused warning while keeping COLOR_KEYS for docs
  void COLOR_KEYS;

  const settings = existing
    ? await prisma.siteSettings.update({ where: { id: existing.id }, data })
    : await prisma.siteSettings.create({ data });

  res.json(toSettingsDto(settings));
});

export default router;
