import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ShieldCheck, MessageCircle, MapPin, HeartHandshake, ArrowRight, Phone } from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Button } from "@/components/ui/button";
import { useStore, defaultSettings } from "@/services/store";
import { getAboutContent } from "@/services/pageService";
import type { AboutContent } from "@/types/cms";
import { resolveImageUrl } from "@/lib/api";

const iconMap = {
  MapPin,
  ShieldCheck,
  MessageCircle,
  HeartHandshake,
} as const;

export function AboutPage() {
  const settings = useStore((s) => s.settings) ?? defaultSettings;
  const [content, setContent] = useState<AboutContent | null>(null);

  useEffect(() => {
    getAboutContent().then(setContent).catch(() => {});
  }, []);

  if (!content) {
    return (
      <PublicLayout>
        <div className="flex min-h-[50vh] items-center justify-center text-muted-foreground">Loading…</div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-[380px_1fr] md:items-center lg:px-8">
          <img
            src={resolveImageUrl(settings.photo)}
            alt={settings.displayName}
            className="aspect-[4/5] w-full rounded-2xl object-cover shadow-lift md:w-[380px]"
          />
          <div>
            <div className="text-xs font-medium uppercase tracking-[0.22em] text-primary">{content.hero.eyebrow}</div>
            <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">{settings.displayName}</h1>
            <div className="mt-1 text-white/70">
              {settings.title} · Addis Ababa
            </div>
            <p className="mt-5 max-w-xl text-lg text-white/85">"{content.hero.quote}"</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl font-semibold text-ink">{content.story.title}</h2>
        <div className="mt-6 space-y-5 text-lg leading-relaxed text-foreground">
          {content.story.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      <section className="bg-muted/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold text-ink">{content.whyWorkWithMe.title}</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {content.whyWorkWithMe.items.map((f) => {
              const Icon = iconMap[f.icon as keyof typeof iconMap] ?? MapPin;
              return (
                <div key={f.title} className="rounded-2xl bg-surface p-6 shadow-soft">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-semibold text-ink">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-ink py-16 text-white">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold">{content.cta.title}</h2>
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
            <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10">
              <Link to="/properties">
                Browse listings <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
