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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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

export function HomePage() {
  const [props, setProps] = useState<Property[]>([]);
  const [content, setContent] = useState<HomeContent | null>(null);
  const settings = useStore((s) => s.settings) ?? defaultSettings;

  useEffect(() => {
    getProperties().then(setProps);
    getHomeContent().then(setContent).catch(() => {});
  }, []);

  const featured = props.filter((p) => p.featured).slice(0, 6);
  if (!content) {
    return (
      <PublicLayout transparent>
        <div className="flex min-h-[50vh] items-center justify-center text-muted-foreground">Loading…</div>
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
            <Link to="/properties" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark">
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
    navigate(`/properties?${new URLSearchParams(Object.fromEntries(Object.entries({ type: type || undefined, area: area || undefined, priceMax: priceMax || undefined}).filter(([,v])=>v!=null&&v!==""))).toString()}`);
  }

  return (
    <section className="relative min-h-[85vh] w-full overflow-hidden">
      <img
        src={resolveImageUrl(content.hero.image)}
        alt={content.hero.imageAlt}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
      <div className="relative mx-auto flex min-h-[85vh] max-w-7xl flex-col justify-end px-4 pb-40 pt-28 sm:px-6 lg:px-8">
        <span className="text-xs font-medium uppercase tracking-[0.22em] text-primary">{content.hero.eyebrow}</span>
        <h1 className="mt-4 max-w-3xl font-serif text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
          {content.hero.title}
        </h1>
        <p className="mt-4 max-w-xl text-base text-white/85 sm:text-lg">{content.hero.subtitle}</p>
      </div>

      <div className="relative -mt-24 px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-2xl bg-white p-5 shadow-lift sm:p-6">
          <div className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Property Type</label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue placeholder="Any type" />
                </SelectTrigger>
                <SelectContent>
                  {propertyTypes.map((t) => (
                    <SelectItem key={t} value={t}>
                      {propertyTypeLabels[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Area</label>
              <Input placeholder="e.g. Bole, CMC" value={area} onChange={(e) => setArea(e.target.value)} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Max Price (ETB)</label>
              <Input type="number" placeholder="Any" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button onClick={search} className="h-10 w-full bg-primary hover:bg-primary-dark md:w-auto md:px-8">
                <Search className="mr-2 h-4 w-4" /> Search
              </Button>
            </div>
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
            <div key={it.label} className="flex items-center gap-4 px-4 py-8 sm:justify-center">
              <Icon className="h-8 w-8 text-primary" />
              <div>
                <div className="font-serif text-2xl font-semibold text-ink">{it.value}</div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{it.label}</div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">{children}</section>;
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
        {eyebrow && <div className="text-xs font-medium uppercase tracking-[0.22em] text-primary">{eyebrow}</div>}
        <h2 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">{title}</h2>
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
        <SectionHeader eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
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
                  <h3 className="font-serif text-2xl font-semibold text-white">{it.label}</h3>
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

function MeetBelay({ settings, content }: { settings: typeof defaultSettings; content: HomeContent["meetBelay"] }) {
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
            <div className="font-serif text-3xl font-semibold">{content.yearsBadge.value}</div>
            <div className="text-xs uppercase tracking-wider">{content.yearsBadge.label}</div>
          </div>
        </div>
        <div>
          <div className="text-xs font-medium uppercase tracking-[0.22em] text-primary">{content.eyebrow}</div>
          <h2 className="mt-2 font-serif text-4xl font-semibold text-ink">
            {content.titlePrefix} {settings.displayName}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{settings.bio}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {content.badges.map((b) => (
              <span key={b} className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground">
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
            <div key={t.name} className="rounded-2xl bg-surface p-8 shadow-soft">
              <div className="flex gap-1 text-primary">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 text-foreground">"{t.quote}"</p>
              <div className="mt-6 text-sm font-medium text-ink">— {t.name}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA({ settings, content }: { settings: typeof defaultSettings; content: HomeContent["finalCta"] }) {
  return (
    <section className="bg-ink py-16 text-white">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 text-center sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl font-semibold sm:text-4xl">{content.title}</h2>
        <p className="max-w-2xl text-white/80">{content.subtitle}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="bg-whatsapp hover:brightness-110">
            <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}>
              <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp
            </a>
          </Button>
          <Button asChild size="lg" className="bg-primary hover:bg-primary-dark">
            <a href={`tel:${settings.phone}`}>
              <Phone className="mr-2 h-4 w-4" /> Call {settings.phone}
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
