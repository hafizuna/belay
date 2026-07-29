import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Home, CheckCircle2, Clock, XCircle, ArrowRight } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { getProperties } from "@/services/propertyService";
import type { Property } from "@/data/properties";
import { propertyTypeLabels, propertyTypes } from "@/config/propertyTypeFields";
import { StatusBadge } from "@/components/public/StatusBadge";
import { formatETB } from "@/lib/format";

export function AdminDashboardPage() {
  const auth = useRequireAuth();
  const [props, setProps] = useState<Property[]>([]);
  useEffect(() => { getProperties().then(setProps); }, []);
  if (!auth) return null;

  const total = props.length;
  const avail = props.filter((p) => p.status === "available").length;
  const res = props.filter((p) => p.status === "reserved").length;
  const sold = props.filter((p) => p.status === "sold").length;

  const byType = propertyTypes.map((t) => ({
    t, n: props.filter((p) => p.type === t).length,
  })).filter((b) => b.n > 0);
  const maxN = Math.max(1, ...byType.map((b) => b.n));

  const recent = [...props].sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 5);

  return (
    <AdminShell title="Dashboard">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Home} tone="bg-primary/10 text-primary" label="Total Properties" value={total} />
        <StatCard icon={CheckCircle2} tone="bg-success/15 text-[color:var(--success)]" label="Available" value={avail} />
        <StatCard icon={Clock} tone="bg-warning/15 text-[color:var(--warning)]" label="Reserved" value={res} />
        <StatCard icon={XCircle} tone="bg-sold/15 text-[color:var(--sold)]" label="Sold" value={sold} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl bg-white p-6 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-ink">Recent Properties</h2>
            <Link to="/admin/properties" className="text-sm text-primary hover:text-primary-dark">View all <ArrowRight className="ml-1 inline h-3.5 w-3.5" /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr><th className="px-3 py-2">Title</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Price</th><th></th></tr>
              </thead>
              <tbody>
                {recent.map((p) => (
                  <tr key={p.id} className="border-t border-border">
                    <td className="px-3 py-3 font-medium text-ink">{p.title}</td>
                    <td className="px-3 py-3 text-muted-foreground">{propertyTypeLabels[p.type]}</td>
                    <td className="px-3 py-3"><StatusBadge status={p.status} /></td>
                    <td className="px-3 py-3 font-medium">{formatETB(p.price)}</td>
                    <td className="px-3 py-3 text-right"><Link to={`/admin/properties/${p.id}/edit`} className="text-primary hover:text-primary-dark">Edit</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-soft">
          <h2 className="mb-6 font-serif text-lg font-semibold text-ink">Properties by Type</h2>
          <div className="space-y-4">
            {byType.map((b) => (
              <div key={b.t}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-foreground">{propertyTypeLabels[b.t]}</span>
                  <span className="font-medium text-ink">{b.n}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(b.n / maxN) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

function StatCard({ icon: Icon, tone, label, value }: any) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-soft">
      <div className={`grid h-10 w-10 place-items-center rounded-lg ${tone}`}><Icon className="h-5 w-5" /></div>
      <div className="mt-4 font-serif text-3xl font-semibold text-ink">{value}</div>
      <div className="mt-1 text-sm text-muted-foreground">{label}</div>
    </div>
  );
}
