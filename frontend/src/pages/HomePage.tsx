import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  Search,
  ArrowRight,
  Phone,
  MessageCircle,
  ShieldCheck,
  BadgeCheck,
  Users,
  Star,
  Building,
  Building2,
  Home as HomeIcon,
  Store,
  TreePine,
  Warehouse,
  DoorOpen,
  Briefcase,
  Layers,
} from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { PropertyCard } from "@/components/public/PropertyCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getProperties } from "@/services/propertyService";
import { getHomeContent } from "@/services/pageService";
import type { Property } from "@/data/properties";
import type { HomeContent } from "@/types/cms";
import { useStore, defaultSettings } from "@/services/store";
import { resolveImageUrl } from "@/lib/api";
import { propertyTypeLabels, propertyTypes } from "@/config/propertyTypeFields";

const statIcons = [HomeIcon, BadgeCheck, Users, ShieldCheck];
const typeIcons: Record<string, typeof Building2> = {
  apartment: Building2,
  condominium: Building,
  studio: DoorOpen,
  villa: HomeIcon,
  duplex: Layers,
  commercial: Store,
  office: Briefcase,
  shop: Store,
  warehouse: Warehouse,
  land: TreePine,
};

// Default background image if not loaded yet
const defaultBackground =
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2400&q=80";

export function HomePage() {
  const [props, setProps] = useState<Property[]>([]);
  const [content, setContent] = useState<HomeContent | null>(null);
  const settings = useStore((s) => s.settings) ?? defaultSettings;

  useEffect(() => {
    getProperties()
      .then(setProps)
      .catch(() => {});
    getHomeContent()
      .then(setContent)
      .catch(() => {
        // Fallback content in case API is down or not set up
        setContent({
          hero: {
            eyebrow: "Trusted Real Estate Advisor in Addis Ababa",
            title: "Find your next home or investment with Belay.",
            subtitle:
              "Verified listings across the city — apartments, villas, commercial spaces, and land. Personal, professional guidance from first viewing to closing.",
            image: defaultBackground,
            imageAlt: "Modern residential building in Addis Ababa",
          },
          stats: [
            { value: "120+", label: "Properties Sold" },
            { value: "5+", label: "Years Experience" },
            { value: "200+", label: "Happy Clients" },
            { value: "100%", label: "Verified Listings" },
          ],
          featured: {
            eyebrow: "Handpicked",
            title: "Featured Properties",
            subtitle:
              "A curated selection of the most sought-after listings in Addis Ababa.",
          },
          browseByType: {
            eyebrow: "Explore",
            title: "Browse by Type",
            subtitle:
              "Whether you're looking for a family home or a strategic investment, start here.",
            items: [],
          },
          meetBelay: {
            eyebrow: "Meet Your Advisor",
            titlePrefix: "Meet",
            badges: [
              "5+ Years Experience",
              "Certified Sales Professional",
              "Verified Listings Only",
            ],
            yearsBadge: { value: "5+", label: "Years in Real Estate" },
          },
          testimonials: {
            eyebrow: "Testimonials",
            title: "Trusted by clients across Addis",
            items: [
              {
                name: "Selam T.",
                quote:
                  "Belay found us our dream apartment in Bole within two weeks. Honest advice, zero pressure — a rare experience.",
              },
            ],
          },
          finalCta: {
            title: "Ready to find your next property?",
            subtitle:
              "Reach out today for a no-pressure conversation about what you're looking for.",
          },
        });
      });
  }, []);

  const featured = props.filter((p) => p.featured).slice(0, 6);
  if (!content) {
    return (
      <PublicLayout transparent>
        <div className="flex min-h-[50vh] items-center justify-center text-muted-foreground">
          Loading…
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout transparent>
      <Hero content={content} />
      <StatsStrip stats={content.stats} />

      <Section>
        <SectionHeader
          eyebrow={content.featured.eyebrow}
          title={content.featured.title}
          subtitle={content.featured.subtitle}
          action={
            <Link
              to="/properties"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <PropertyCard key={p.id} p={p} />
          ))}
        </div>
      </Section>

      <BrowseByType content={content.browseByType} />
      <MeetBelay settings={settings} content={content.meetBelay} />
      <Testimonials content={content.testimonials} />
      <FinalCTA settings={settings} content={content.finalCta} />
    </PublicLayout>
  );
}

function Hero({ content }: { content: HomeContent }) {
  const navigate = useNavigate();
  const [type, setType] = useState<string>("");
  const [area, setArea] = useState<string>("");
  const [priceMax, setPriceMax] = useState<string>("");

  function search() {
    navigate(
      `/properties?${new URLSearchParams(
        Object.fromEntries(
          Object.entries({
            type: type || undefined,
            area: area || undefined,
            priceMax: priceMax || undefined,
          }).filter(([, v]) => v != null && v !== ""),
        ),
      ).toString()}`,
    );
  }

  // Highly-curated properties with actual pricing, sizes, locations and luxury specifications
  const portfolioCol1 = [
    {
      img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
      title: "The Vertex Penthouse",
      location: "Bole, Addis Ababa",
      price: "ETB 24,500,000",
      type: "Apartment",
      specs: "3 Beds • 3 Baths • 185 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80",
      title: "Zoma Premium Villa",
      location: "Old Airport",
      price: "ETB 85,000,000",
      type: "Luxury Villa",
      specs: "5 Beds • 6 Baths • 450 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
      title: "CMC Horizon Duplex",
      location: "CMC, Addis Ababa",
      price: "ETB 18,900,000",
      type: "Duplex",
      specs: "2 Beds • 2 Baths • 140 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=600&q=80",
      title: "Meskel Square Plaza",
      location: "Kazanchis",
      price: "ETB 45,000,000",
      type: "Commercial",
      specs: "Offices • 350 m²",
    },
    // Duplicate 1:1 for perfect loop seamless scroll
    {
      img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
      title: "The Vertex Penthouse",
      location: "Bole, Addis Ababa",
      price: "ETB 24,500,000",
      type: "Apartment",
      specs: "3 Beds • 3 Baths • 185 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80",
      title: "Zoma Premium Villa",
      location: "Old Airport",
      price: "ETB 85,000,000",
      type: "Luxury Villa",
      specs: "5 Beds • 6 Baths • 450 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
      title: "CMC Horizon Duplex",
      location: "CMC, Addis Ababa",
      price: "ETB 18,900,000",
      type: "Duplex",
      specs: "2 Beds • 2 Baths • 140 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=600&q=80",
      title: "Meskel Square Plaza",
      location: "Kazanchis",
      price: "ETB 45,000,000",
      type: "Commercial",
      specs: "Offices • 350 m²",
    },
  ];

  const portfolioCol2 = [
    {
      img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=600&q=80",
      title: "Bole High-rise Studio",
      location: "Bole Atlas",
      price: "ETB 9,500,000",
      type: "Studio",
      specs: "1 Bed • 1 Bath • 65 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=600&q=80",
      title: "Imperial Garden Villa",
      location: "Summit, Addis",
      price: "ETB 58,000,000",
      type: "Villa",
      specs: "4 Beds • 4 Baths • 380 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=600&q=80",
      title: "The Century Residency",
      location: "Kazanchis",
      price: "ETB 31,000,000",
      type: "Apartment",
      specs: "3 Beds • 3 Baths • 210 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80",
      title: "Bole Commercial Outlet",
      location: "Bole Medhanialem",
      price: "ETB 72,000,000",
      type: "Shop",
      specs: "Retail • Ground Floor • 190 m²",
    },
    // Duplicate 1:1 for perfect loop seamless scroll
    {
      img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=600&q=80",
      title: "Bole High-rise Studio",
      location: "Bole Atlas",
      price: "ETB 9,500,000",
      type: "Studio",
      specs: "1 Bed • 1 Bath • 65 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=600&q=80",
      title: "Imperial Garden Villa",
      location: "Summit, Addis",
      price: "ETB 58,000,000",
      type: "Villa",
      specs: "4 Beds • 4 Baths • 380 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=600&q=80",
      title: "The Century Residency",
      location: "Kazanchis",
      price: "ETB 31,000,000",
      type: "Apartment",
      specs: "3 Beds • 3 Baths • 210 m²",
    },
    {
      img: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80",
      title: "Bole Commercial Outlet",
      location: "Bole Medhanialem",
      price: "ETB 72,000,000",
      type: "Shop",
      specs: "Retail • Ground Floor • 190 m²",
    },
  ];

  return (
    <section className="relative min-h-[92vh] w-full overflow-hidden bg-gradient-to-br from-[#0c0d0f] via-[#121418] to-[#1a1c22] text-white lg:flex lg:items-center">
      {/* Dynamic Animated Glowing Backdrop Gradient Blobs (Framer-like ambient feel) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-primary/10 rounded-full blur-[110px] animate-glow" />
        <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] bg-primary-dark/80 rounded-full blur-[140px] animate-glow [animation-delay:4s]" />
      </div>

      {/* Background Admin Image on mobile & Desktop fallback element */}
      <div className="absolute inset-0 block h-full w-full opacity-20 lg:hidden z-0">
        <img
          src={resolveImageUrl(content.hero.image)}
          alt={content.hero.imageAlt}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d0f] via-[#121418]/90 to-[#121418]/60" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-20 pt-28 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24 z-10">
        {/* Left Side: Content & Search */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 bg-white/5 border border-white/10 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/90">
              {content.hero.eyebrow}
            </span>
          </div>

          <h1 className="mt-6 max-w-2xl font-serif text-4xl font-bold leading-[1.12] text-white sm:text-5xl lg:text-[56px] tracking-tight">
            {content.hero.title}
          </h1>
          <p className="mt-5 max-w-xl text-base text-white/70 leading-relaxed sm:text-lg">
            {content.hero.subtitle}
          </p>

          {/* Premium Glassmorphic Search Control Center */}
          <div className="mt-10 w-full max-w-3xl rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 p-6 shadow-2xl relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.01] to-white/[0.03] rounded-3xl pointer-events-none" />
            <div className="grid gap-4 md:grid-cols-[1.1fr_1fr_1.1fr_auto]">
              <div>
                <label className="mb-2 block text-xs font-semibold text-white/50 tracking-wider uppercase">
                  Property Type
                </label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="border-white/15 bg-white/[0.05] text-white focus:ring-1 focus:ring-primary h-11 rounded-xl">
                    <SelectValue placeholder="Any type" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#121418] border-white/10 text-white">
                    {propertyTypes.map((t) => (
                      <SelectItem
                        key={t}
                        value={t}
                        className="hover:bg-white/5"
                      >
                        {propertyTypeLabels[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold text-white/50 tracking-wider uppercase">
                  Area
                </label>
                <Input
                  className="border-white/15 bg-white/[0.05] text-white placeholder:text-white/35 focus:ring-1 focus:ring-primary h-11 rounded-xl w-full"
                  placeholder="e.g. Bole, CMC"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold text-white/50 tracking-wider uppercase">
                  Max Price (ETB)
                </label>
                <Input
                  className="border-white/15 bg-white/[0.05] text-white placeholder:text-white/35 focus:ring-1 focus:ring-primary h-11 rounded-xl w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  type="number"
                  placeholder="Any"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button
                  onClick={search}
                  className="h-11 w-full bg-primary hover:bg-primary-dark text-white rounded-xl shadow-lg transition-transform duration-200 active:scale-95 md:w-auto md:px-8 font-semibold"
                >
                  <Search className="mr-2 h-4.5 w-4.5" /> Search
                </Button>
              </div>
            </div>
          </div>

          {/* Luxurious status indicator displaying current Admin set Hero image */}
          <div className="mt-8 flex items-center gap-4 bg-white/[0.03] backdrop-blur-md border border-white/10 rounded-2xl p-4 max-w-sm">
            <div className="relative">
              <img
                src={resolveImageUrl(content.hero.image)}
                alt="Admin selection"
                className="w-14 h-14 object-cover rounded-xl shadow-lg border border-white/15"
              />
              <span className="absolute -bottom-1.5 -right-1.5 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-primary" />
              </span>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary">
                Featured Cover Image
              </div>
              <div className="text-xs font-semibold text-white mt-1 truncate max-w-[220px]">
                {content.hero.imageAlt || "Exclusive House"}
              </div>
              <div className="text-[10px] text-white/40 mt-0.5">
                Dynamic Background Admin Choice
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Ultra-premium flowing property portfolio animation cards */}
        <div className="hidden lg:col-span-5 lg:flex h-[620px] overflow-hidden gap-6 relative select-none">
          {/* Fading absolute overlay blur gradients top and bottom */}
          <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#0c0d0f] via-[#121418]/60 to-transparent z-10 pointer-events-none" />
          <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#1a1c22] via-[#121418]/60 to-transparent z-10 pointer-events-none" />

          {/* First flowing column - going UP */}
          <div className="flex flex-col gap-6 w-1/2 animate-marquee-up hover:[animation-play-state:paused] cursor-grab active:cursor-grabbing transition-transform duration-300">
            {portfolioCol1.map((item, i) => (
              <div
                key={`portfolio1-${i}`}
                className="relative overflow-hidden rounded-2xl bg-white/[0.03] border border-white/[0.08] shadow-lift group transition-all duration-300 hover:scale-[1.03] hover:border-primary/40"
              >
                <div className="aspect-[4/4.5] overflow-hidden relative">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-[9px] font-bold tracking-widest text-primary uppercase px-2.5 py-1 rounded-full border border-white/10">
                    {item.type}
                  </span>
                </div>
                <div className="p-4 bg-gradient-to-b from-white/[0.02] to-white/[0.05]">
                  <h4 className="text-sm font-semibold text-white truncate">
                    {item.title}
                  </h4>
                  <div className="text-[11px] text-white/50 mt-1 truncate">
                    {item.location}
                  </div>
                  <div className="text-xs text-white/40 mt-1 truncate font-sans">
                    {item.specs}
                  </div>
                  <div className="text-sm font-bold text-primary mt-2">
                    {item.price}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Second flowing column - going DOWN */}
          <div className="flex flex-col gap-6 w-1/2 animate-marquee-down hover:[animation-play-state:paused] cursor-grab active:cursor-grabbing transition-transform duration-300">
            {portfolioCol2.map((item, i) => (
              <div
                key={`portfolio2-${i}`}
                className="relative overflow-hidden rounded-2xl bg-white/[0.03] border border-white/[0.08] shadow-lift group transition-all duration-300 hover:scale-[1.03] hover:border-primary/40"
              >
                <div className="aspect-[4/4.5] overflow-hidden relative">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-[9px] font-bold tracking-widest text-primary uppercase px-2.5 py-1 rounded-full border border-white/10">
                    {item.type}
                  </span>
                </div>
                <div className="p-4 bg-gradient-to-b from-white/[0.02] to-white/[0.05]">
                  <h4 className="text-sm font-semibold text-white truncate">
                    {item.title}
                  </h4>
                  <div className="text-[11px] text-white/50 mt-1 truncate">
                    {item.location}
                  </div>
                  <div className="text-xs text-white/40 mt-1 truncate font-sans">
                    {item.specs}
                  </div>
                  <div className="text-sm font-bold text-primary mt-2">
                    {item.price}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function StatsStrip({ stats }: { stats: HomeContent["stats"] }) {
  return (
    <section className="border-b border-border bg-surface">
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-border px-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
        {stats.map((it, i) => {
          const Icon = statIcons[i] ?? HomeIcon;
          return (
            <div
              key={it.label}
              className="flex items-center gap-4 px-4 py-8 sm:justify-center"
            >
              <Icon className="h-8 w-8 text-primary" />
              <div>
                <div className="font-serif text-2xl font-semibold text-ink">
                  {it.value}
                </div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  {it.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      {children}
    </section>
  );
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow && (
          <div className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
            {eyebrow}
          </div>
        )}
        <h2 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
          {title}
        </h2>
        {subtitle && <p className="mt-3 text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function BrowseByType({ content }: { content: HomeContent["browseByType"] }) {
  return (
    <section className="bg-muted/60 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow={content.eyebrow}
          title={content.title}
          subtitle={content.subtitle}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {content.items.map((it) => {
            const Icon = typeIcons[it.type] ?? Building2;
            return (
              <Link
                key={it.type}
                to={`/properties?type=${it.type}`}
                className="group relative block h-64 overflow-hidden rounded-2xl shadow-soft"
              >
                <img
                  src={resolveImageUrl(it.image)}
                  alt={it.label}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent transition-opacity group-hover:from-ink/95" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <Icon className="mb-3 h-6 w-6 text-primary" />
                  <h3 className="font-serif text-2xl font-semibold text-white">
                    {it.label}
                  </h3>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm text-white/80 opacity-0 transition-opacity group-hover:opacity-100">
                    Browse listings <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function MeetBelay({
  settings,
  content,
}: {
  settings: typeof defaultSettings;
  content: HomeContent["meetBelay"];
}) {
  return (
    <Section>
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className="relative">
          <img
            src={resolveImageUrl(settings.photo)}
            alt={settings.displayName}
            className="aspect-[4/5] w-full rounded-2xl object-cover shadow-lift"
          />
          <div className="absolute -bottom-6 -right-6 hidden rounded-2xl bg-primary p-6 text-primary-foreground shadow-lift md:block">
            <div className="font-serif text-3xl font-semibold">
              {content.yearsBadge.value}
            </div>
            <div className="text-xs uppercase tracking-wider">
              {content.yearsBadge.label}
            </div>
          </div>
        </div>
        <div>
          <div className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
            {content.eyebrow}
          </div>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-ink">
            {content.titlePrefix} {settings.displayName}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            {settings.bio}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {content.badges.map((b) => (
              <span
                key={b}
                className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground"
              >
                {b}
              </span>
            ))}
          </div>
          <Button asChild className="mt-8 bg-primary hover:bg-primary-dark">
            <Link to="/about">
              Learn more about me <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}

function Testimonials({ content }: { content: HomeContent["testimonials"] }) {
  return (
    <section className="bg-muted/60 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow={content.eyebrow} title={content.title} />
        <div className="grid gap-6 md:grid-cols-3">
          {content.items.map((t) => (
            <div
              key={t.name}
              className="rounded-2xl bg-surface p-8 shadow-soft"
            >
              <div className="flex gap-1 text-primary">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 text-foreground">"{t.quote}"</p>
              <div className="mt-6 text-sm font-medium text-ink">
                — {t.name}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA({
  settings,
  content,
}: {
  settings: typeof defaultSettings;
  content: HomeContent["finalCta"];
}) {
  return (
    <section className="bg-ink py-16 text-white">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 text-center sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
          {content.title}
        </h2>
        <p className="max-w-2xl text-white/80">{content.subtitle}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="bg-whatsapp hover:brightness-110"
          >
            <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}>
              <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp
            </a>
          </Button>
          <Button
            asChild
            size="lg"
            className="bg-primary hover:bg-primary-dark"
          >
            <a href={`tel:${settings.phone}`}>
              <Phone className="mr-2 h-4 w-4" /> Call {settings.phone}
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
