import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, X, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DynamicAttributeFields } from "@/components/admin/DynamicAttributeFields";
import { propertyTypeLabels, showsBedBath, type PropertyStatus, type PropertyType } from "@/config/propertyTypeFields";
import { createProperty, updateProperty } from "@/services/propertyService";
import type { Property } from "@/data/properties";
import { uploadFiles, resolveImageUrl } from "@/lib/api";
import { toast } from "sonner";

interface Props { initial?: Property; mode: "new" | "edit"; }

export function PropertyForm({ initial, mode }: Props) {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Omit<Property, "id" | "created_at">>({
    title: initial?.title ?? "",
    type: initial?.type ?? "apartment",
    status: initial?.status ?? "available",
    price: initial?.price ?? 0,
    location: initial?.location ?? "",
    area: initial?.area ?? "",
    size_sqm: initial?.size_sqm ?? 0,
    bedrooms: initial?.bedrooms,
    bathrooms: initial?.bathrooms,
    description: initial?.description ?? "",
    cover_image: initial?.cover_image ?? "",
    gallery_images: initial?.gallery_images ?? [],
    attributes: initial?.attributes ?? {},
    featured: initial?.featured ?? false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function update<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function onTypeChange(t: PropertyType) {
    setForm((f) => ({ ...f, type: t, attributes: {}, bedrooms: undefined, bathrooms: undefined }));
  }

  function addImages(files: FileList | null) {
    if (!files) return;
    uploadFiles(Array.from(files))
      .then((urls) => {
        const next = [...form.gallery_images, ...urls];
        setForm((f) => ({ ...f, gallery_images: next, cover_image: f.cover_image || next[0] || "" }));
      })
      .catch(() => toast.error("Image upload failed"));
  }
  function removeImage(url: string) {
    const next = form.gallery_images.filter((u) => u !== url);
    setForm((f) => ({ ...f, gallery_images: next, cover_image: f.cover_image === url ? next[0] ?? "" : f.cover_image }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = "Required";
    if (!form.location.trim()) errs.location = "Required";
    if (!form.price || form.price <= 0) errs.price = "Enter a price";
    if (!form.size_sqm || form.size_sqm <= 0) errs.size_sqm = "Enter a size";
    if (!form.cover_image) errs.cover_image = "Add at least one photo";
    setErrors(errs);
    if (Object.keys(errs).length) { toast.error("Please fix the highlighted fields"); return; }

    setSaving(true);
    try {
      const attrs = form.attributes as Record<string, unknown>;
      const bedrooms =
        showsBedBath(form.type) && attrs.bedrooms != null && attrs.bedrooms !== ""
          ? Number(attrs.bedrooms)
          : undefined;
      const bathrooms =
        showsBedBath(form.type) && attrs.bathrooms != null && attrs.bathrooms !== ""
          ? Number(attrs.bathrooms)
          : undefined;
      const payload = { ...form, bedrooms, bathrooms };
      if (mode === "new") { await createProperty(payload); toast.success("Property created"); }
      else if (initial) { await updateProperty(initial.id, payload); toast.success("Property updated"); }
      navigate("/admin/properties");
    } finally { setSaving(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card title="Basic Information">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title *" error={errors.title}>
            <Input value={form.title} onChange={(e) => update("title", e.target.value)} />
          </Field>
          <Field label="Property Type *">
            <Select value={form.type} onValueChange={(v) => onTypeChange(v as PropertyType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {(Object.keys(propertyTypeLabels) as PropertyType[]).map((t) => (
                  <SelectItem key={t} value={t}>{propertyTypeLabels[t]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Price (ETB) *" error={errors.price}>
            <Input type="number" value={form.price || ""} onChange={(e) => update("price", Number(e.target.value))} />
          </Field>
          <Field label="Size (m²) *" error={errors.size_sqm}>
            <Input type="number" value={form.size_sqm || ""} onChange={(e) => update("size_sqm", Number(e.target.value))} />
          </Field>
          <Field label="Location *" error={errors.location}>
            <Input value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="e.g. Bole, near Edna Mall" />
          </Field>
          <Field label="Area">
            <Input value={form.area} onChange={(e) => update("area", e.target.value)} placeholder="e.g. Bole" />
          </Field>
          <Field label="Status">
            <Select value={form.status} onValueChange={(v) => update("status", v as PropertyStatus)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="reserved">Reserved</SelectItem>
                <SelectItem value="sold">Sold</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Featured on homepage">
            <Select value={form.featured ? "yes" : "no"} onValueChange={(v) => update("featured", v === "yes")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="no">No</SelectItem>
                <SelectItem value="yes">Yes</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
      </Card>

      <Card title="Specifications" subtitle={`Fields for ${propertyTypeLabels[form.type]}`}>
        <DynamicAttributeFields type={form.type} values={form.attributes} onChange={(v) => update("attributes", v)} />
      </Card>

      <Card title="Description">
        <Textarea rows={6} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Describe the property, its highlights, and the area." />
      </Card>

      <Card title="Photos" subtitle="First image (or the one you mark) is the cover.">
        {errors.cover_image && <div className="mb-3 text-sm text-destructive">{errors.cover_image}</div>}
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/40 px-6 py-10 text-center transition hover:border-primary hover:bg-primary/5">
          <Upload className="h-8 w-8 text-primary" />
          <div className="mt-2 font-medium text-ink">Drop images or click to upload</div>
          <div className="text-xs text-muted-foreground">Uploaded to server — persists across sessions</div>
          <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => addImages(e.target.files)} />
        </label>
        {form.gallery_images.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {form.gallery_images.map((url) => (
              <div key={url} className="group relative overflow-hidden rounded-lg border border-border">
                <img src={resolveImageUrl(url)} alt="" className="aspect-square w-full object-cover" />
                {form.cover_image === url && <div className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-white">Cover</div>}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 transition group-hover:opacity-100">
                  <button type="button" onClick={() => update("cover_image", url)} className="rounded bg-white/90 p-1 text-ink" aria-label="Set as cover"><Star className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => removeImage(url)} className="rounded bg-white/90 p-1 text-destructive" aria-label="Remove"><X className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-3 border-t border-border bg-white px-4 py-4 sm:mx-0 sm:rounded-xl">
        <Button type="button" variant="outline" onClick={() => navigate("/admin/properties")}>Cancel</Button>
        <Button type="submit" disabled={saving} className="bg-primary hover:bg-primary-dark">{saving ? "Saving…" : "Save Property"}</Button>
      </div>
    </form>
  );
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-soft">
      <div className="mb-5">
        <h2 className="font-serif text-lg font-semibold text-ink">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
      {error && <div className="mt-1 text-xs text-destructive">{error}</div>}
    </div>
  );
}
