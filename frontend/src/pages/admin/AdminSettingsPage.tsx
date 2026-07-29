import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getSettings, updateSettings } from "@/services/settingsService";
import type { Settings } from "@/types/cms";
import { uploadFile, resolveImageUrl } from "@/lib/api";
import { BRAND_COLOR_FIELDS, DEFAULT_BRAND_COLORS, applyBrandTheme, type BrandColorKey } from "@/lib/brandTheme";
import { toast } from "sonner";

export function AdminSettingsPage() {
  const auth = useRequireAuth();
  const [f, setF] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettings().then(setF).catch(() => {});
  }, []);

  // Live preview of brand colors while editing
  useEffect(() => {
    if (f) applyBrandTheme(f);
  }, [f]);

  if (!auth || !f) return null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await updateSettings(f!);
      setF(saved);
      toast.success("Settings saved — branding applies site-wide");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  async function uploadField(field: "photo" | "logo" | "favicon", file: File | undefined) {
    if (!file) return;
    try {
      const url = await uploadFile(file);
      setF({ ...f!, [field]: url });
      toast.success("Uploaded — click Save to apply");
    } catch {
      toast.error("Upload failed");
    }
  }

  function setColor(key: BrandColorKey, value: string) {
    setF({ ...f!, [key]: value });
  }

  function resetColors() {
    setF({ ...f!, ...DEFAULT_BRAND_COLORS });
    toast.message("Colors reset to defaults — click Save to apply");
  }

  return (
    <AdminShell title="Settings">
      <form onSubmit={save} className="max-w-3xl space-y-6">
        <section className="rounded-2xl bg-white p-6 shadow-soft">
          <h2 className="mb-1 font-serif text-lg font-semibold text-ink">Branding — Logo & favicon</h2>
          <p className="mb-5 text-sm text-muted-foreground">
            Upload here, or place <code className="rounded bg-muted px-1">logo.png</code> /{" "}
            <code className="rounded bg-muted px-1">logo.jpg</code> in{" "}
            <code className="rounded bg-muted px-1">frontend/public/assets/</code>. Admin uploads take priority.
          </p>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <Label>Site logo</Label>
              <div className="mt-2 flex flex-col gap-3 rounded-xl border border-dashed border-border bg-muted/30 p-4">
                {(f.logo || true) && (
                  <div className="flex h-16 items-center rounded-lg bg-ink/5 px-3">
                    {f.logo ? (
                      <img src={resolveImageUrl(f.logo)} alt="Logo preview" className="max-h-12 w-auto object-contain" />
                    ) : (
                      <span className="text-xs text-muted-foreground">No upload yet — will use /assets/logo.png if present</span>
                    )}
                  </div>
                )}
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => uploadField("logo", e.target.files?.[0])} />
                {f.logo && (
                  <Button type="button" variant="outline" size="sm" onClick={() => setF({ ...f, logo: "" })}>
                    Clear uploaded logo
                  </Button>
                )}
              </div>
            </div>
            <div>
              <Label>Favicon (browser tab)</Label>
              <div className="mt-2 flex flex-col gap-3 rounded-xl border border-dashed border-border bg-muted/30 p-4">
                <div className="flex h-16 items-center gap-3 rounded-lg bg-ink/5 px-3">
                  <img
                    src={f.favicon ? resolveImageUrl(f.favicon) : "/favicon.svg"}
                    alt="Favicon"
                    className="h-10 w-10 rounded object-contain"
                  />
                  <span className="text-xs text-muted-foreground">{f.favicon ? "Custom favicon" : "Default SVG (not Lovable)"}</span>
                </div>
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,.ico" onChange={(e) => uploadField("favicon", e.target.files?.[0])} />
                {f.favicon && (
                  <Button type="button" variant="outline" size="sm" onClick={() => setF({ ...f, favicon: "" })}>
                    Clear uploaded favicon
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-soft">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-lg font-semibold text-ink">Brand colors</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                These drive every primary button, WhatsApp/Telegram accents, badges, header/footer, and admin chrome.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={resetColors}>
              Reset defaults
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {BRAND_COLOR_FIELDS.map(({ key, label, hint }) => (
              <ColorField
                key={key}
                label={label}
                hint={hint}
                value={f[key]}
                onChange={(v) => setColor(key, v)}
              />
            ))}
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <PreviewChip className="bg-primary text-primary-foreground" label="Primary button" />
            <PreviewChip className="bg-whatsapp text-white" label="WhatsApp" />
            <PreviewChip className="bg-telegram text-white" label="Telegram" />
            <PreviewChip className="bg-ink text-white" label="Ink / dark" />
            <PreviewChip className="bg-success/15 text-[color:var(--success)] ring-1 ring-[color:var(--success)]/30" label="Available" />
            <PreviewChip className="bg-warning/15 text-[color:var(--warning)] ring-1 ring-[color:var(--warning)]/30" label="Reserved" />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Preview updates as you edit. Click Save to store colors for all visitors.
          </p>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-soft">
          <h2 className="mb-1 font-serif text-lg font-semibold text-ink">Profile</h2>
          <p className="mb-5 text-sm text-muted-foreground">
            Used on Home (Meet section), About, property detail cards, and header contact label.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label>Display name</Label>
              <Input value={f.displayName} onChange={(e) => setF({ ...f, displayName: e.target.value })} />
            </div>
            <div>
              <Label>Role / title</Label>
              <Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label>Bio</Label>
              <Textarea rows={4} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label>Profile photo</Label>
              <div className="mt-2 flex items-center gap-4">
                {f.photo && <img src={resolveImageUrl(f.photo)} alt="" className="h-16 w-16 rounded-full object-cover" />}
                <input type="file" accept="image/*" onChange={(e) => uploadField("photo", e.target.files?.[0])} />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-soft">
          <h2 className="mb-1 font-serif text-lg font-semibold text-ink">Contact</h2>
          <p className="mb-5 text-sm text-muted-foreground">Header, footer, contact page, WhatsApp float, property sidebars.</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label>Phone</Label>
              <Input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            </div>
            <div>
              <Label>WhatsApp number</Label>
              <Input value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} placeholder="+2519…" />
            </div>
            <div>
              <Label>Telegram username</Label>
              <Input value={f.telegram} onChange={(e) => setF({ ...f, telegram: e.target.value })} placeholder="without @" />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <Label>Areas served</Label>
              <Textarea rows={2} value={f.areasServed} onChange={(e) => setF({ ...f, areasServed: e.target.value })} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-soft">
          <h2 className="mb-1 font-serif text-lg font-semibold text-ink">Social links</h2>
          <p className="mb-5 text-sm text-muted-foreground">Full URLs for footer icons. Leave blank to hide.</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label>Facebook URL</Label>
              <Input value={f.facebook} onChange={(e) => setF({ ...f, facebook: e.target.value })} />
            </div>
            <div>
              <Label>Instagram URL</Label>
              <Input value={f.instagram} onChange={(e) => setF({ ...f, instagram: e.target.value })} />
            </div>
            <div>
              <Label>LinkedIn URL</Label>
              <Input value={f.linkedin} onChange={(e) => setF({ ...f, linkedin: e.target.value })} />
            </div>
            <div>
              <Label>TikTok URL</Label>
              <Input value={f.tiktok} onChange={(e) => setF({ ...f, tiktok: e.target.value })} />
            </div>
          </div>
        </section>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" asChild>
            <Link to="/">Preview site</Link>
          </Button>
          <Button type="submit" disabled={saving} className="bg-primary hover:bg-primary-dark">
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </AdminShell>
  );
}

function ColorField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const hex = /^#[0-9A-Fa-f]{6}$/.test(value) ? value : "#000000";
  return (
    <div className="rounded-xl border border-border p-3">
      <Label className="mb-1.5 block">{label}</Label>
      <p className="mb-2 text-[11px] text-muted-foreground">{hint}</p>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={hex}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-10 w-12 cursor-pointer rounded border border-border bg-transparent p-0.5"
          aria-label={label}
        />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          placeholder="#B5502F"
          className="font-mono uppercase"
          maxLength={7}
        />
      </div>
    </div>
  );
}

function PreviewChip({ className, label }: { className: string; label: string }) {
  return (
    <div className={`rounded-lg px-3 py-2 text-center text-xs font-medium ${className}`}>{label}</div>
  );
}
