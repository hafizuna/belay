import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getPageContent, updatePageContent } from "@/services/pageService";
import type { AboutContent, ContactContent, HomeContent } from "@/types/cms";
import { uploadFile } from "@/lib/api";
import { resolveImageUrl } from "@/lib/api";
import { toast } from "sonner";

export function AdminContentPage() {
  const auth = useRequireAuth();
  const [home, setHome] = useState<HomeContent | null>(null);
  const [about, setAbout] = useState<AboutContent | null>(null);
  const [contact, setContact] = useState<ContactContent | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      getPageContent<HomeContent>("home"),
      getPageContent<AboutContent>("about"),
      getPageContent<ContactContent>("contact"),
    ]).then(([h, a, c]) => {
      setHome(h);
      setAbout(a);
      setContact(c);
    });
  }, []);

  if (!auth || !home || !about || !contact) return null;

  async function saveHome() {
    setSaving(true);
    try {
      await updatePageContent("home", home!);
      toast.success("Home page saved");
    } finally {
      setSaving(false);
    }
  }

  async function saveAbout() {
    setSaving(true);
    try {
      await updatePageContent("about", about!);
      toast.success("About page saved");
    } finally {
      setSaving(false);
    }
  }

  async function saveContact() {
    setSaving(true);
    try {
      await updatePageContent("contact", contact!);
      toast.success("Contact page saved");
    } finally {
      setSaving(false);
    }
  }

  async function uploadHeroImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFile(file);
    setHome({ ...home!, hero: { ...home!.hero, image: url } });
  }

  return (
    <AdminShell title="Page Content">
      <Tabs defaultValue="home">
        <TabsList>
          <TabsTrigger value="home">Home</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="contact">Contact</TabsTrigger>
        </TabsList>

        <TabsContent value="home" className="mt-6 space-y-6">
          <Card title="Hero">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Eyebrow"><Input value={home.hero.eyebrow} onChange={(e) => setHome({ ...home, hero: { ...home.hero, eyebrow: e.target.value } })} /></Field>
              <Field label="Image alt"><Input value={home.hero.imageAlt} onChange={(e) => setHome({ ...home, hero: { ...home.hero, imageAlt: e.target.value } })} /></Field>
              <Field label="Title" className="sm:col-span-2"><Input value={home.hero.title} onChange={(e) => setHome({ ...home, hero: { ...home.hero, title: e.target.value } })} /></Field>
              <Field label="Subtitle" className="sm:col-span-2"><Textarea rows={2} value={home.hero.subtitle} onChange={(e) => setHome({ ...home, hero: { ...home.hero, subtitle: e.target.value } })} /></Field>
              <Field label="Hero image" className="sm:col-span-2">
                <img src={resolveImageUrl(home.hero.image)} alt="" className="mb-2 h-32 rounded-lg object-cover" />
                <input type="file" accept="image/*" onChange={uploadHeroImage} />
              </Field>
            </div>
          </Card>

          <Card title="Stats strip">
            {home.stats.map((s, i) => (
              <div key={i} className="mb-3 grid gap-3 sm:grid-cols-2">
                <Input placeholder="Value" value={s.value} onChange={(e) => { const stats = [...home.stats]; stats[i] = { ...s, value: e.target.value }; setHome({ ...home, stats }); }} />
                <Input placeholder="Label" value={s.label} onChange={(e) => { const stats = [...home.stats]; stats[i] = { ...s, label: e.target.value }; setHome({ ...home, stats }); }} />
              </div>
            ))}
          </Card>

          <Card title="Meet Your Advisor">
            <p className="mb-3 text-sm text-muted-foreground">
              Profile photo, name, and bio come from Settings. Edit section labels and badges here.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Eyebrow">
                <Input
                  value={home.meetBelay.eyebrow}
                  onChange={(e) => setHome({ ...home, meetBelay: { ...home.meetBelay, eyebrow: e.target.value } })}
                />
              </Field>
              <Field label="Title prefix (before display name)">
                <Input
                  value={home.meetBelay.titlePrefix}
                  onChange={(e) => setHome({ ...home, meetBelay: { ...home.meetBelay, titlePrefix: e.target.value } })}
                />
              </Field>
              <Field label="Years badge value">
                <Input
                  value={home.meetBelay.yearsBadge.value}
                  onChange={(e) =>
                    setHome({
                      ...home,
                      meetBelay: { ...home.meetBelay, yearsBadge: { ...home.meetBelay.yearsBadge, value: e.target.value } },
                    })
                  }
                />
              </Field>
              <Field label="Years badge label">
                <Input
                  value={home.meetBelay.yearsBadge.label}
                  onChange={(e) =>
                    setHome({
                      ...home,
                      meetBelay: { ...home.meetBelay, yearsBadge: { ...home.meetBelay.yearsBadge, label: e.target.value } },
                    })
                  }
                />
              </Field>
              <Field label="Badges (comma-separated)" className="sm:col-span-2">
                <Input
                  value={home.meetBelay.badges.join(", ")}
                  onChange={(e) =>
                    setHome({
                      ...home,
                      meetBelay: {
                        ...home.meetBelay,
                        badges: e.target.value.split(",").map((b) => b.trim()).filter(Boolean),
                      },
                    })
                  }
                />
              </Field>
            </div>
          </Card>

          <Card title="Testimonials">
            {home.testimonials.items.map((t, i) => (
              <div key={i} className="mb-4 space-y-2 rounded-lg border border-border p-4">
                <Input placeholder="Name" value={t.name} onChange={(e) => { const items = [...home.testimonials.items]; items[i] = { ...t, name: e.target.value }; setHome({ ...home, testimonials: { ...home.testimonials, items } }); }} />
                <Textarea placeholder="Quote" value={t.quote} onChange={(e) => { const items = [...home.testimonials.items]; items[i] = { ...t, quote: e.target.value }; setHome({ ...home, testimonials: { ...home.testimonials, items } }); }} />
              </div>
            ))}
          </Card>

          <Card title="Final CTA">
            <Field label="Title"><Input value={home.finalCta.title} onChange={(e) => setHome({ ...home, finalCta: { ...home.finalCta, title: e.target.value } })} /></Field>
            <Field label="Subtitle"><Textarea value={home.finalCta.subtitle} onChange={(e) => setHome({ ...home, finalCta: { ...home.finalCta, subtitle: e.target.value } })} /></Field>
          </Card>

          <div className="flex justify-end"><Button onClick={saveHome} disabled={saving} className="bg-primary hover:bg-primary-dark">Save Home Page</Button></div>
        </TabsContent>

        <TabsContent value="about" className="mt-6 space-y-6">
          <Card title="Hero">
            <Field label="Eyebrow"><Input value={about.hero.eyebrow} onChange={(e) => setAbout({ ...about, hero: { ...about.hero, eyebrow: e.target.value } })} /></Field>
            <Field label="Quote"><Textarea rows={3} value={about.hero.quote} onChange={(e) => setAbout({ ...about, hero: { ...about.hero, quote: e.target.value } })} /></Field>
          </Card>
          <Card title="My story">
            <Field label="Title"><Input value={about.story.title} onChange={(e) => setAbout({ ...about, story: { ...about.story, title: e.target.value } })} /></Field>
            {about.story.paragraphs.map((p, i) => (
              <Field key={i} label={`Paragraph ${i + 1}`}>
                <Textarea rows={3} value={p} onChange={(e) => { const paragraphs = [...about.story.paragraphs]; paragraphs[i] = e.target.value; setAbout({ ...about, story: { ...about.story, paragraphs } }); }} />
              </Field>
            ))}
          </Card>
          <Card title="Why work with me">
            {about.whyWorkWithMe.items.map((item, i) => (
              <div key={i} className="mb-4 space-y-2 rounded-lg border border-border p-4">
                <Input placeholder="Title" value={item.title} onChange={(e) => { const items = [...about.whyWorkWithMe.items]; items[i] = { ...item, title: e.target.value }; setAbout({ ...about, whyWorkWithMe: { ...about.whyWorkWithMe, items } }); }} />
                <Textarea placeholder="Description" value={item.description} onChange={(e) => { const items = [...about.whyWorkWithMe.items]; items[i] = { ...item, description: e.target.value }; setAbout({ ...about, whyWorkWithMe: { ...about.whyWorkWithMe, items } }); }} />
              </div>
            ))}
          </Card>
          <div className="flex justify-end"><Button onClick={saveAbout} disabled={saving} className="bg-primary hover:bg-primary-dark">Save About Page</Button></div>
        </TabsContent>

        <TabsContent value="contact" className="mt-6 space-y-6">
          <Card title="Header">
            <Field label="Title"><Input value={contact.header.title} onChange={(e) => setContact({ ...contact, header: { ...contact.header, title: e.target.value } })} /></Field>
            <Field label="Subtitle"><Textarea value={contact.header.subtitle} onChange={(e) => setContact({ ...contact, header: { ...contact.header, subtitle: e.target.value } })} /></Field>
          </Card>
          <Card title="Availability">
            <Field label="Hours"><Input value={contact.availability.hours} onChange={(e) => setContact({ ...contact, availability: { ...contact.availability, hours: e.target.value } })} /></Field>
            <Field label="Note"><Input value={contact.availability.note ?? ""} onChange={(e) => setContact({ ...contact, availability: { ...contact.availability, note: e.target.value } })} /></Field>
          </Card>
          <div className="flex justify-end"><Button onClick={saveContact} disabled={saving} className="bg-primary hover:bg-primary-dark">Save Contact Page</Button></div>
        </TabsContent>
      </Tabs>
    </AdminShell>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-soft">
      <h2 className="mb-4 font-serif text-lg font-semibold text-ink">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
    </div>
  );
}
