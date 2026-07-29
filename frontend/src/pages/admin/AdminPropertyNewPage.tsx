import { AdminShell } from "@/components/admin/AdminShell";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export function AdminPropertyNewPage() {
  const auth = useRequireAuth();
  if (!auth) return null;
  return (
    <AdminShell title="Add New Property">
      <PropertyForm mode="new" />
    </AdminShell>
  );
}
