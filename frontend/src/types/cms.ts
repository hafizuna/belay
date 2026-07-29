export interface Settings {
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

export interface HomeContent {
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    image: string;
    imageAlt: string;
  };
  stats: { value: string; label: string }[];
  featured: { eyebrow: string; title: string; subtitle: string };
  browseByType: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: { type: string; label: string; image: string }[];
  };
  meetBelay: {
    eyebrow: string;
    titlePrefix: string;
    badges: string[];
    yearsBadge: { value: string; label: string };
  };
  testimonials: {
    eyebrow: string;
    title: string;
    items: { name: string; quote: string }[];
  };
  finalCta: { title: string; subtitle: string };
}

export interface AboutContent {
  hero: { eyebrow: string; quote: string };
  story: { title: string; paragraphs: string[] };
  whyWorkWithMe: {
    title: string;
    items: { icon: string; title: string; description: string }[];
  };
  cta: { title: string };
}

export interface ContactContent {
  header: { title: string; subtitle: string };
  availability: { title: string; hours: string; note?: string };
  form: { interests: string[] };
}

export type LeadSource = "website_form" | "phone_call" | "whatsapp" | "referral" | "manual";
export type InquiryStatus =
  | "new"
  | "contacted"
  | "viewing_scheduled"
  | "negotiating"
  | "closed_won"
  | "closed_lost";

export interface Lead {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  source: LeadSource;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  inquiries?: Inquiry[];
  _count?: { inquiries: number };
}

export interface Inquiry {
  id: number;
  propertyId: string;
  leadId: number;
  status: InquiryStatus;
  message: string | null;
  notes: string | null;
  lastContactedAt: string | null;
  createdAt: string;
  updatedAt: string;
  lead?: Lead;
  property?: {
    id: string;
    title: string;
    coverImage?: string | null;
    status?: string;
    location?: string;
    price?: number;
  };
}
