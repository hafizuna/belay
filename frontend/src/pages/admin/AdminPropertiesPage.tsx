import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2, Pencil } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { getProperties, deleteProperty, updatePropertyStatus } from "@/services/propertyService";
import type { Property } from "@/data/properties";
import { propertyTypeLabels, propertyTypes, type PropertyStatus } from "@/config/propertyTypeFields";
import { StatusBadge } from "@/components/public/StatusBadge";
import { formatETB } from "@/lib/format";
import { resolveImageUrl } from "@/lib/api";
import { toast } from "sonner";

export function AdminPropertiesPage() {
  const auth = useRequireAuth();
  const [props, setProps] = useState<Property[]>([]);
  const [q, setQ] = useState("");
  const [tf, setTf] = useState("all");
  const [sf, setSf] = useState("all");

  async function reload() { setProps(await getProperties()); }
  useEffect(() => { reload(); }, []);

  const filtered = useMemo(() => props.filter((p) => {
    if (tf !== "all" && p.type !== tf) return false;
    if (sf !== "all" && p.status !== sf) return false;
    if (q && !`${p.title} ${p.location}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  }), [props, q, tf, sf]);

  if (!auth) return null;

  async function changeStatus(id: string, status: PropertyStatus) {
    const previous = props.find((p) => p.id === id)?.status;
    setProps((list) => list.map((p) => (p.id === id ? { ...p, status } : p)));
    const updated = await updatePropertyStatus(id, status);
    if (!updated) {
      if (previous) setProps((list) => list.map((p) => (p.id === id ? { ...p, status: previous } : p)));
      toast.error("Could not update status");
      return;
    }
    toast.success("Status updated");
  }

  async function remove(id: string) {
    await deleteProperty(id);
    toast.success("Property deleted");
    reload();
  }

  return (
    <AdminShell title="Properties">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search title or location…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <Select value={tf} onValueChange={setTf}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {propertyTypes.map((t) => (
              <SelectItem key={t} value={t}>
                {propertyTypeLabels[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sf} onValueChange={setSf}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="reserved">Reserved</SelectItem>
            <SelectItem value="sold">Sold</SelectItem>
          </SelectContent>
        </Select>
        <Button asChild className="ml-auto bg-primary hover:bg-primary-dark"><Link to="/admin/properties/new"><Plus className="mr-2 h-4 w-4" /> Add New Property</Link></Button>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Property</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Added</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-16 text-center text-muted-foreground">No properties match.</td></tr>
              )}
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-border align-middle">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={resolveImageUrl(p.cover_image)} alt="" className="h-12 w-16 rounded-md object-cover" />
                      <div className="min-w-0">
                        <div className="truncate font-medium text-ink">{p.title}</div>
                        <div className="text-xs text-muted-foreground">#{p.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{propertyTypeLabels[p.type]}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.location}</td>
                  <td className="px-4 py-3 font-medium">{formatETB(p.price)}</td>
                  <td className="px-4 py-3">
                    <Select value={p.status} onValueChange={(v) => changeStatus(p.id, v as PropertyStatus)}>
                      <SelectTrigger className="h-8 w-[130px] border-transparent bg-transparent p-0 shadow-none [&>svg]:hidden">
                        <StatusBadge status={p.status} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="reserved">Reserved</SelectItem>
                        <SelectItem value="sold">Sold</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{p.created_at}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Button asChild size="icon" variant="ghost"><Link to={`/admin/properties/${p.id}/edit`}><Pencil className="h-4 w-4" /></Link></Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete this property?</AlertDialogTitle>
                            <AlertDialogDescription>This will remove "{p.title}" from your listings. This cannot be undone.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => remove(p.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
