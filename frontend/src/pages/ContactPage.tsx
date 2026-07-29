import { useEffect, useState } from "react";
import { Phone, Mail, MessageCircle, Send, MapPin, Clock } from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore, defaultSettings } from "@/services/store";
import { getContactContent } from "@/services/pageService";
import { submitContact } from "@/services/contactService";
import type { ContactContent } from "@/types/cms";
import { toast } from "sonner";

export function ContactPage() {
  const settings = useStore((s) => s.settings) ?? defaultSettings;
  const [content, setContent] = useState<ContactContent | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", interest: "", message: "" });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    getContactContent().then(setContent).catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.phone) {
      toast.error("Please provide your name and phone.");
      return;
    }
    setSending(true);
    try {
      await submitContact(form);
      toast.success("Message sent! Belay will be in touch soon.");
      setForm({ name: "", phone: "", email: "", interest: "", message: "" });
    } catch {
      toast.error("Could not send message. Please try again.");
    } finally {
      setSending(false);
    }
  }

  const cards = [
    { icon: MessageCircle, label: "WhatsApp", value: settings.whatsapp, href: `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`, tone: "bg-whatsapp" },
    { icon: Phone, label: "Phone", value: settings.phone, href: `tel:${settings.phone}`, tone: "bg-primary" },
    { icon: Send, label: "Telegram", value: `@${settings.telegram}`, href: `https://t.me/${settings.telegram}`, tone: "bg-telegram" },
    { icon: Mail, label: "Email", value: settings.email, href: `mailto:${settings.email}`, tone: "bg-ink" },
  ];

  if (!content) {
    return (
      <PublicLayout>
        <div className="flex min-h-[50vh] items-center justify-center text-muted-foreground">Loading…</div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h1 className="font-serif text-4xl font-semibold text-ink sm:text-5xl">{content.header.title}</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">{content.header.subtitle}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-8 shadow-soft">
            <h2 className="font-serif text-2xl font-semibold text-ink">Send a message</h2>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="c-name">Name *</Label>
                  <Input id="c-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="c-phone">Phone *</Label>
                  <Input id="c-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div>
                <Label htmlFor="c-email">Email (optional)</Label>
                <Input id="c-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="c-interest">I'm interested in</Label>
                <Select value={form.interest} onValueChange={(v) => setForm({ ...form, interest: v })}>
                  <SelectTrigger id="c-interest">
                    <SelectValue placeholder="Select…" />
                  </SelectTrigger>
                  <SelectContent>
                    {content.form.interests.map((opt) => (
                      <SelectItem key={opt} value={opt.toLowerCase().replace(/\s+/g, "-")}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="c-msg">Message</Label>
                <Textarea id="c-msg" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <Button type="submit" disabled={sending} className="w-full bg-primary hover:bg-primary-dark">
                {sending ? "Sending…" : "Send message"}
              </Button>
            </form>
          </div>

          <div className="space-y-4">
            {cards.map((c) => (
              <a
                key={c.label}
                href={c.href}
                className="flex items-center gap-5 rounded-2xl border border-border bg-surface p-6 shadow-soft transition hover:shadow-lift"
              >
                <div className={`grid h-12 w-12 place-items-center rounded-xl text-white ${c.tone}`}>
                  <c.icon className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">{c.label}</div>
                  <div className="truncate text-base font-semibold text-ink">{c.value}</div>
                </div>
              </a>
            ))}

            <div className="rounded-2xl border border-border bg-muted/40 p-6">
              <div className="flex items-center gap-3 text-ink">
                <Clock className="h-5 w-5 text-primary" />
                <span className="font-semibold">{content.availability.title}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{content.availability.hours}</p>
              {content.availability.note && (
                <p className="mt-1 text-sm text-muted-foreground">{content.availability.note}</p>
              )}
              <div className="mt-4 flex items-center gap-3 text-ink">
                <MapPin className="h-5 w-5 text-primary" />
                <span className="font-semibold">Areas served</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{settings.areasServed}</p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border">
              <div className="grid aspect-[16/9] place-items-center bg-gradient-to-br from-muted to-accent/40 text-muted-foreground">
                <div className="text-center">
                  <MapPin className="mx-auto h-8 w-8 text-primary" />
                  <div className="mt-2 font-medium text-foreground">Addis Ababa & surrounding areas</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
