import { Link, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { MapPin, Bed, Bath, Ruler, MessageCircle, Phone, Send, ChevronLeft, ChevronRight, X } from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { PropertyCard } from "@/components/public/PropertyCard";
import { StatusBadge } from "@/components/public/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { getPropertyById, getProperties } from "@/services/propertyService";
import type { Property } from "@/data/properties";
import { propertyTypeFields, propertyTypeLabels, formatAttrValue, showsBedBath, type PropertyType } from "@/config/propertyTypeFields";
import { formatETB } from "@/lib/format";
import { useStore, defaultSettings } from "@/services/store";
import { resolveImageUrl } from "@/lib/api";
import { submitInquiry } from "@/services/leadService";
import { toast } from "sonner";

export function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [p, setP] = useState<Property | null | undefined>(undefined);
  const [all, setAll] = useState<Property[]>([]);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const settings = useStore((s) => s.settings) ?? defaultSettings;

  useEffect(() => {
    if (!id) {
      setP(null);
      return;
    }
    setActive(0);
    getPropertyById(id).then((r) => setP(r));
    getProperties().then(setAll);
  }, [id]);

  const similar = useMemo(() => {
    if (!p) return [];
    return all.filter((x) => x.id !== p.id && x.type === p.type).slice(0, 3);
  }, [p, all]);

  if (p === undefined) return <PublicLayout><div className="mx-auto max-w-7xl px-4 py-16">Loading…</div></PublicLayout>;
  if (p === null) return <PublicLayout><NotFound /></PublicLayout>;

  const fields = propertyTypeFields[p.type as PropertyType] ?? [];
  const gallery = (p.gallery_images.length ? p.gallery_images : [p.cover_image]).map(resolveImageUrl);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-6 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">Home</Link> / <Link to="/properties" className="hover:text-primary">Properties</Link> / <span className="text-foreground">{p.title}</span>
        </nav>

        {/* Gallery */}
        <div className="grid gap-3 lg:grid-cols-[1fr_140px]">
          <button onClick={() => setLightbox(true)} className="overflow-hidden rounded-2xl bg-muted">
            <img src={gallery[active]} alt={p.title} className="aspect-[16/9] w-full object-cover transition hover:opacity-95" />
          </button>
          <div className="flex gap-3 overflow-x-auto lg:flex-col lg:overflow-y-auto">
            {gallery.map((g, i) => (
              <button
                key={g + i}
                onClick={() => setActive(i)}
                className={`h-20 w-32 shrink-0 overflow-hidden rounded-lg border-2 transition lg:h-24 lg:w-full ${
                  i === active ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
               }`}
              >
                <img src={g} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={p.status} />
              <span className="text-sm text-muted-foreground">{propertyTypeLabels[p.type as PropertyType] ?? p.type}</span>
            </div>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-ink sm:text-4xl">{p.title}</h1>
            <div className="mt-2 flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" /> {p.location}
            </div>
            <div className="mt-4 text-3xl font-semibold text-primary">{formatETB(p.price)}</div>

            <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-4">
              {showsBedBath(p.type as PropertyType) && p.bedrooms != null && <SpecPill icon={Bed} label="Bedrooms" value={p.bedrooms} />}
              {showsBedBath(p.type as PropertyType) && p.bathrooms != null && <SpecPill icon={Bath} label="Bathrooms" value={p.bathrooms} />}
              <SpecPill icon={Ruler} label="Size" value={`${p.size_sqm} m²`} />
              <SpecPill icon={MapPin} label="Type" value={propertyTypeLabels[p.type as PropertyType] ?? p.type} />
            </div>

            <Section title="Description">
              <p className="whitespace-pre-line leading-relaxed text-foreground">{p.description}</p>
            </Section>

            <Section title="Specifications">
              <div className="overflow-hidden rounded-xl border border-border">
                <table className="w-full">
                  <tbody>
                    {fields.map((f, i) => (
                      <tr key={f.key} className={i % 2 ? "bg-muted/40" : "bg-surface"}>
                        <td className="w-1/2 px-4 py-3 text-sm text-muted-foreground">{f.label}</td>
                        <td className="px-4 py-3 text-sm font-medium text-foreground">{formatAttrValue(f, p.attributes[f.key])}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>

            <Section title="Location">
              <div className="overflow-hidden rounded-2xl border border-border">
                <div className="grid aspect-[16/7] place-items-center bg-gradient-to-br from-muted to-accent/30 text-muted-foreground">
                  <div className="text-center">
                    <MapPin className="mx-auto h-8 w-8 text-primary" />
                    <div className="mt-2 font-medium text-foreground">{p.location}</div>
                    <div className="mt-1 text-xs">Map preview</div>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                {p.area} is one of the most sought-after areas in Addis Ababa, with excellent access to schools, restaurants, and business districts.
              </p>
            </Section>
          </div>

          {/* Sticky contact sidebar */}
          <aside>
            <div className="sticky top-24 space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-soft">
              <div className="flex items-center gap-3">
                <img src={resolveImageUrl(settings.photo)} alt={settings.displayName} className="h-14 w-14 rounded-full object-cover" />
                <div>
                  <div className="font-semibold text-ink">{settings.displayName}</div>
                  <div className="text-xs text-muted-foreground">{settings.title}</div>
                </div>
              </div>
              <div className="space-y-2">
                {settings.whatsapp && (
                  <Button asChild className="w-full bg-whatsapp hover:brightness-110">
                    <a
                      href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${settings.displayName}, I'm interested in "${p.title}"`)}`}
                    >
                      <MessageCircle className="mr-2 h-4 w-4" /> Chat on WhatsApp
                    </a>
                  </Button>
                )}
                {settings.phone && (
                  <Button asChild className="w-full bg-primary hover:bg-primary-dark">
                    <a href={`tel:${settings.phone}`}>
                      <Phone className="mr-2 h-4 w-4" /> Call Now
                    </a>
                  </Button>
                )}
                {settings.telegram && (
                  <Button asChild variant="outline" className="w-full border-telegram text-telegram hover:bg-telegram/10 hover:text-telegram">
                    <a href={`https://t.me/${settings.telegram.replace(/^@/, "")}`}>
                      <Send className="mr-2 h-4 w-4" /> Message on Telegram
                    </a>
                  </Button>
                )}
              </div>

              <div className="pt-4">
                <h3 className="mb-3 text-sm font-semibold text-ink">Send an inquiry</h3>
                <InquiryForm propertyId={p.id} propertyTitle={p.title} />
              </div>
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-6 font-serif text-2xl font-semibold text-ink">Similar Properties</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s) => <PropertyCard key={s.id} p={s} />)}
            </div>
          </section>
        )}
      </div>

      <Dialog open={lightbox} onOpenChange={setLightbox}>
        <DialogContent className="max-w-5xl border-0 bg-transparent p-0 shadow-none">
          <div className="relative">
            <img src={gallery[active]} alt={p.title} className="max-h-[85vh] w-full rounded-lg object-contain" />
            <button onClick={() => setActive((active - 1 + gallery.length) % gallery.length)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"><ChevronLeft className="h-5 w-5" /></button>
            <button onClick={() => setActive((active + 1) % gallery.length)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"><ChevronRight className="h-5 w-5" /></button>
            <button onClick={() => setLightbox(false)} className="absolute right-2 top-2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"><X className="h-5 w-5" /></button>
          </div>
        </DialogContent>
      </Dialog>
    </PublicLayout>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 border-t border-border pt-8">
      <h2 className="mb-4 font-serif text-2xl font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

function SpecPill({ icon: Icon, label, value }: any) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="h-5 w-5" /></div>
      <div className="min-w-0">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="truncate text-sm font-semibold text-ink">{value}</div>
      </div>
    </div>
  );
}

function InquiryForm({ propertyId, propertyTitle }: { propertyId: string; propertyTitle: string }) {
  const settings = useStore((s) => s.settings) ?? defaultSettings;
  const [form, setForm] = useState({ name: "", phone: "", message: `I'm interested in "${propertyTitle}".` });
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Please provide your name and phone.");
      return;
    }
    setSending(true);
    try {
      await submitInquiry({ ...form, propertyId });
      toast.success(`Inquiry sent! ${settings.displayName || "Belay"} will contact you shortly.`);
      setForm({ name: "", phone: "", message: "" });
    } catch {
      toast.error("Could not send inquiry. Please try again.");
    } finally {
      setSending(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <Label htmlFor="iq-name" className="text-xs">Your name</Label>
        <Input id="iq-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div>
        <Label htmlFor="iq-phone" className="text-xs">Phone</Label>
        <Input id="iq-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </div>
      <div>
        <Label htmlFor="iq-msg" className="text-xs">Message</Label>
        <Textarea id="iq-msg" rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      </div>
      <Button type="submit" disabled={sending} className="w-full bg-ink hover:bg-ink/90">
        {sending ? "Sending…" : "Send Inquiry"}
      </Button>
    </form>
  );
}

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-serif text-4xl font-semibold text-ink">Property not found</h1>
      <p className="mt-3 text-muted-foreground">This listing may have been removed or is no longer available.</p>
      <Button asChild className="mt-6 bg-primary hover:bg-primary-dark"><Link to="/properties">Browse properties</Link></Button>
    </div>
  );
}
