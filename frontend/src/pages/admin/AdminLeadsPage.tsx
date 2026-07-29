import { Link } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Phone, Mail, Clock } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  createLead,
  getInquiries,
  getLeads,
  updateInquiry,
} from "@/services/leadService";
import { getProperties } from "@/services/propertyService";
import type { Inquiry, InquiryStatus, Lead, LeadSource } from "@/types/cms";
import type { Property } from "@/data/properties";
import { resolveImageUrl } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  viewing_scheduled: "Viewing scheduled",
  negotiating: "Negotiating",
  closed_won: "Closed won",
  closed_lost: "Closed lost",
};

const SOURCE_LABELS: Record<LeadSource, string> = {
  website_form: "Website",
  phone_call: "Phone",
  whatsapp: "WhatsApp",
  referral: "Referral",
  manual: "Manual",
};

export function AdminLeadsPage() {
  const auth = useRequireAuth();
  const [tab, setTab] = useState<"leads" | "followup">("leads");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [followUps, setFollowUps] = useState<Inquiry[]>([]);
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [addOpen, setAddOpen] = useState(false);

  const load = useCallback(async () => {
    const [l, f] = await Promise.all([getLeads(q || undefined), getInquiries({ followUpDays: 3 })]);
    setLeads(l);
    setFollowUps(f);
  }, [q]);

  useEffect(() => {
    if (!auth) return;
    load().catch(() => toast.error("Failed to load leads"));
    getProperties().then(setProperties).catch(() => {});
  }, [auth, load]);

  if (!auth) return null;

  async function onStatusChange(inquiryId: number, status: InquiryStatus) {
    try {
      await updateInquiry(inquiryId, { status });
      toast.success("Status updated");
      await load();
    } catch {
      toast.error("Could not update status");
    }
  }

  async function onNotesSave(inquiryId: number, notes: string) {
    try {
      await updateInquiry(inquiryId, { notes });
      toast.success("Notes saved");
      await load();
    } catch {
      toast.error("Could not save notes");
    }
  }

  return (
    <AdminShell title="Leads">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button
            variant={tab === "leads" ? "default" : "outline"}
            className={tab === "leads" ? "bg-primary hover:bg-primary-dark" : ""}
            onClick={() => setTab("leads")}
          >
            All leads ({leads.length})
          </Button>
          <Button
            variant={tab === "followup" ? "default" : "outline"}
            className={tab === "followup" ? "bg-primary hover:bg-primary-dark" : ""}
            onClick={() => setTab("followup")}
          >
            Follow-up needed ({followUps.length})
          </Button>
        </div>
        <AddLeadDialog
          open={addOpen}
          onOpenChange={setAddOpen}
          properties={properties}
          onCreated={async () => {
            setAddOpen(false);
            await load();
          }}
        />
      </div>

      {tab === "leads" && (
        <>
          <div className="mb-4 flex gap-2">
            <div className="relative max-w-sm flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search name, phone, email…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && load()}
              />
            </div>
            <Button variant="outline" onClick={() => load()}>
              Search
            </Button>
          </div>

          <div className="space-y-3">
            {leads.length === 0 && (
              <div className="rounded-2xl bg-white p-10 text-center text-muted-foreground shadow-soft">
                No leads yet. Inquiries from property pages will appear here.
              </div>
            )}
            {leads.map((lead) => (
              <div key={lead.id} className="overflow-hidden rounded-2xl bg-white shadow-soft">
                <button
                  type="button"
                  className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left hover:bg-muted/30"
                  onClick={() => setExpanded(expanded === lead.id ? null : lead.id)}
                >
                  <div>
                    <div className="font-semibold text-ink">{lead.name}</div>
                    <div className="mt-1 flex flex-wrap gap-3 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" /> {lead.phone}
                      </span>
                      {lead.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" /> {lead.email}
                        </span>
                      )}
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                        {SOURCE_LABELS[lead.source]}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {lead._count?.inquiries ?? lead.inquiries?.length ?? 0}{" "}
                    {(lead._count?.inquiries ?? lead.inquiries?.length ?? 0) === 1 ? "property" : "properties"}
                  </div>
                </button>

                {expanded === lead.id && (
                  <div className="border-t border-border bg-muted/20 px-5 py-4">
                    {!lead.inquiries?.length ? (
                      <p className="text-sm text-muted-foreground">No property inquiries yet.</p>
                    ) : (
                      <div className="space-y-4">
                        {lead.inquiries.map((inq) => (
                          <InquiryRow
                            key={inq.id}
                            inquiry={inq}
                            onStatusChange={onStatusChange}
                            onNotesSave={onNotesSave}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "followup" && (
        <div className="space-y-3">
          <p className="mb-2 text-sm text-muted-foreground">
            Open inquiries with no contact in the last 3 days (or never contacted).
          </p>
          {followUps.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center text-muted-foreground shadow-soft">
              You're caught up — nothing needs follow-up.
            </div>
          ) : (
            followUps.map((inq) => (
              <div key={inq.id} className="rounded-2xl bg-white p-5 shadow-soft">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-ink">{inq.lead?.name}</div>
                    <div className="text-sm text-muted-foreground">{inq.lead?.phone}</div>
                    {inq.property && (
                      <Link
                        to={`/admin/properties/${inq.property.id}/edit`}
                        className="mt-1 block text-sm text-primary hover:underline"
                      >
                        {inq.property.title}
                      </Link>
                    )}
                  </div>
                  <Select
                    value={inq.status}
                    onValueChange={(v) => onStatusChange(inq.id, v as InquiryStatus)}
                  >
                    <SelectTrigger className="w-44">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(STATUS_LABELS) as InquiryStatus[]).map((s) => (
                        <SelectItem key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </AdminShell>
  );
}

function InquiryRow({
  inquiry,
  onStatusChange,
  onNotesSave,
}: {
  inquiry: Inquiry;
  onStatusChange: (id: number, status: InquiryStatus) => void;
  onNotesSave: (id: number, notes: string) => void;
}) {
  const [notes, setNotes] = useState(inquiry.notes ?? "");

  return (
    <div className="rounded-xl border border-border bg-white p-4">
      <div className="flex flex-wrap items-start gap-4">
        {inquiry.property?.coverImage && (
          <img
            src={resolveImageUrl(inquiry.property.coverImage)}
            alt=""
            className="h-14 w-20 rounded-md object-cover"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="font-medium text-ink">{inquiry.property?.title ?? "Property"}</div>
          {inquiry.message && <p className="mt-1 text-sm text-muted-foreground">"{inquiry.message}"</p>}
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {inquiry.lastContactedAt
              ? `Last contacted ${new Date(inquiry.lastContactedAt).toLocaleDateString()}`
              : "Never contacted"}
            <span>·</span>
            <span>Inquired {new Date(inquiry.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        <Select value={inquiry.status} onValueChange={(v) => onStatusChange(inquiry.id, v as InquiryStatus)}>
          <SelectTrigger className={cn("w-44", inquiry.status === "new" && "border-primary")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(STATUS_LABELS) as InquiryStatus[]).map((s) => (
              <SelectItem key={s} value={s}>
                {STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="mt-3 flex gap-2">
        <Textarea
          rows={2}
          placeholder="Internal notes…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="flex-1"
        />
        <Button type="button" variant="outline" onClick={() => onNotesSave(inquiry.id, notes)}>
          Save note
        </Button>
      </div>
    </div>
  );
}

function AddLeadDialog({
  open,
  onOpenChange,
  properties,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  properties: Property[];
  onCreated: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    source: "manual" as LeadSource,
    propertyId: "",
    message: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Name and phone required");
      return;
    }
    setSaving(true);
    try {
      await createLead({
        name: form.name,
        phone: form.phone,
        email: form.email || undefined,
        source: form.source,
        notes: form.notes || undefined,
        propertyId: form.propertyId || undefined,
        message: form.message || undefined,
      });
      toast.success("Lead saved");
      setForm({ name: "", phone: "", email: "", source: "manual", propertyId: "", message: "", notes: "" });
      onCreated();
    } catch {
      toast.error("Could not create lead");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary-dark">
          <Plus className="mr-2 h-4 w-4" /> Add lead
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add lead manually</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label>Name *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label>Phone *</Label>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <Label>Source</Label>
            <Select value={form.source} onValueChange={(v) => setForm({ ...form, source: v as LeadSource })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(SOURCE_LABELS) as LeadSource[]).map((s) => (
                  <SelectItem key={s} value={s}>
                    {SOURCE_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Interested property (optional)</Label>
            <Select
              value={form.propertyId || "__none__"}
              onValueChange={(v) => setForm({ ...form, propertyId: v === "__none__" ? "" : v })}
            >
              <SelectTrigger>
                <SelectValue placeholder="None" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">None</SelectItem>
                {properties.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Notes</Label>
            <Textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <Button type="submit" disabled={saving} className="w-full bg-primary hover:bg-primary-dark">
            {saving ? "Saving…" : "Save lead"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
