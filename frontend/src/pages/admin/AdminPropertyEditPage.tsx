import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { getPropertyById } from "@/services/propertyService";
import type { Property } from "@/data/properties";

export function AdminPropertyEditPage() {
  const auth = useRequireAuth();
  const { id } = useParams<{ id: string }>();
  const [p, setP] = useState<Property | null | undefined>(undefined);
  useEffect(() => {
    if (!id) {
      setP(null);
      return;
    }
    getPropertyById(id).then(setP);
  }, [id]);
  if (!auth) return null;

  return (
    <AdminShell title="Edit Property">
      {p === undefined && <div className="text-muted-foreground">Loading…</div>}
      {p === null && <div className="text-muted-foreground">Property not found.</div>}
      {p && <PropertyForm mode="edit" initial={p} />}
    </AdminShell>
  );
}
