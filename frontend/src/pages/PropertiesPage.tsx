import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, Grid3x3, List as ListIcon, MapPin } from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { PropertyCard } from "@/components/public/PropertyCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { getProperties } from "@/services/propertyService";
import type { Property } from "@/data/properties";
import { propertyTypeLabels, propertyTypes, showsBedBath, type PropertyStatus, type PropertyType } from "@/config/propertyTypeFields";
import { formatETB } from "@/lib/format";
import { StatusBadge } from "@/components/public/StatusBadge";

interface Search {
  type?: PropertyType;
  area?: string;
  priceMax?: string;
}

const TYPES: PropertyType[] = propertyTypes;
const STATUSES: PropertyStatus[] = ["available", "reserved", "sold"];

export function PropertiesPage() {
  const [searchParams] = useSearchParams();
  const initial = {
    type: (searchParams.get("type") as PropertyType) || undefined,
    area: searchParams.get("area") || undefined,
    priceMax: searchParams.get("priceMax") || undefined,
  };
  const [all, setAll] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getProperties().then((p) => { setAll(p); setLoading(false); });
  }, []);

  const priceMin = 0;
  const priceMax = useMemo(() => Math.max(1000000, ...all.map((p) => p.price)), [all]);

  const [types, setTypes] = useState<PropertyType[]>(initial.type ? [initial.type] : []);
  const [statuses, setStatuses] = useState<PropertyStatus[]>(["available", "reserved"]);
  const [beds, setBeds] = useState<string>("any");
  const [area, setArea] = useState(initial.area ?? "");
  const [price, setPrice] = useState<[number, number]>([priceMin, initial.priceMax ? Number(initial.priceMax) : priceMax]);
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState<"grid" | "list">("grid");

  useEffect(() => { setPrice([priceMin, initial.priceMax ? Number(initial.priceMax) : priceMax]); }, [priceMax]);

  const filtered = useMemo(() => {
    let arr = all.filter((p) => {
      if (types.length && !types.includes(p.type)) return false;
      if (statuses.length && !statuses.includes(p.status)) return false;
      if (beds !== "any" && showsBedBath(p.type)) {
        const n = Number(beds.replace("+", ""));
        const b = p.bedrooms ?? 0;
        return beds.endsWith("+") ? b >= n : b === n;
      }
      if (area.trim() && !`${p.area} ${p.location}`.toLowerCase().includes(area.toLowerCase().trim())) return false;
      if (p.price < price[0] || p.price > price[1]) return false;
      return true;
    });
    if (sort === "price-asc") arr = [...arr].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") arr = [...arr].sort((a, b) => b.price - a.price);
    else arr = [...arr].sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    return arr;
  }, [all, types, statuses, beds, area, price, sort]);

  function clearFilters() {
    setTypes([]); setStatuses(["available", "reserved"]); setBeds("any"); setArea(""); setPrice([priceMin, priceMax]);
  }

  const Filters = (
    <div className="space-y-8">
      <FilterGroup title="Property Type">
        {TYPES.map((t) => (
          <label key={t} className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={types.includes(t)}
              onCheckedChange={(v) => setTypes(v ? [...types, t] : types.filter((x) => x !== t))}
            />
            {propertyTypeLabels[t]}
          </label>
        ))}
      </FilterGroup>

      <FilterGroup title="Area">
        <Input placeholder="e.g. Bole" value={area} onChange={(e) => setArea(e.target.value)} />
      </FilterGroup>

      <FilterGroup title="Price Range (ETB)">
        <Slider min={priceMin} max={priceMax} step={100000} value={price} onValueChange={(v) => setPrice([v[0], v[1]] as [number, number])} />
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>{formatETB(price[0])}</span>
          <span>{formatETB(price[1])}</span>
        </div>
      </FilterGroup>

      <FilterGroup title="Bedrooms">
        <div className="flex flex-wrap gap-2">
          {["any", "1", "2", "3", "4+"].map((b) => (
            <button
              key={b}
              onClick={() => setBeds(b)}
              className={`rounded-lg border px-3 py-1.5 text-sm capitalize transition ${
                beds === b ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface hover:border-primary/50"
             }`}
            >{b}</button>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Status">
        {STATUSES.map((s) => (
          <label key={s} className="flex items-center gap-2 text-sm capitalize">
            <Checkbox
              checked={statuses.includes(s)}
              onCheckedChange={(v) => setStatuses(v ? [...statuses, s] : statuses.filter((x) => x !== s))}
            />
            {s}
          </label>
        ))}
      </FilterGroup>

      <button onClick={clearFilters} className="text-sm font-medium text-primary hover:text-primary-dark">
        Clear all filters
      </button>
    </div>
  );

  return (
    <PublicLayout>
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="font-serif text-3xl font-semibold text-ink sm:text-4xl">Properties in Addis Ababa</h1>
          <p className="mt-2 text-muted-foreground">Verified listings, updated regularly.</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-border bg-surface p-6">{Filters}</div>
          </aside>

          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{filtered.length}</span> properties found
              </div>
              <div className="flex items-center gap-3">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm" className="lg:hidden">
                      <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[85vw] overflow-y-auto p-6 sm:w-96">
                    <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
                    <div className="mt-6">{Filters}</div>
                  </SheetContent>
                </Sheet>

                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="price-asc">Price: Low to High</SelectItem>
                    <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  </SelectContent>
                </Select>
                <div className="hidden rounded-lg border border-border sm:flex">
                  <button onClick={() => setView("grid")} className={`p-2 ${view === "grid" ? "bg-primary/10 text-primary" : "text-muted-foreground"}`} aria-label="Grid view"><Grid3x3 className="h-4 w-4" /></button>
                  <button onClick={() => setView("list")} className={`p-2 ${view === "list" ? "bg-primary/10 text-primary" : "text-muted-foreground"}`} aria-label="List view"><ListIcon className="h-4 w-4" /></button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse rounded-2xl bg-muted">
                    <div className="aspect-[4/3] rounded-t-2xl bg-muted-foreground/10" />
                    <div className="space-y-2 p-5">
                      <div className="h-6 w-1/2 rounded bg-muted-foreground/10" />
                      <div className="h-4 w-3/4 rounded bg-muted-foreground/10" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState onClear={clearFilters} />
            ) : view === "grid" ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((p) => <PropertyCard key={p.id} p={p} />)}
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((p) => <ListRow key={p.id} p={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center">
      <MapPin className="mx-auto h-10 w-10 text-muted-foreground" />
      <h3 className="mt-4 font-serif text-xl font-semibold text-ink">No properties match your filters</h3>
      <p className="mt-2 text-sm text-muted-foreground">Try adjusting your search or clearing filters.</p>
      <Button onClick={onClear} className="mt-6 bg-primary hover:bg-primary-dark">Clear filters</Button>
    </div>
  );
}

function ListRow({ p }: { p: Property }) {
  return (
    <Link
      to={`/properties/${p.id}`}
      className="group flex gap-5 overflow-hidden rounded-2xl bg-surface shadow-soft transition hover:shadow-lift"
    >
      <img src={p.cover_image} alt={p.title} className="h-40 w-56 shrink-0 object-cover sm:h-48 sm:w-72" />
      <div className="flex flex-1 flex-col justify-center py-4 pr-6">
        <div className="flex items-center gap-2">
          <StatusBadge status={p.status} />
          <span className="text-xs text-muted-foreground">{propertyTypeLabels[p.type]}</span>
        </div>
        <div className="mt-2 text-xl font-semibold text-primary">{formatETB(p.price)}</div>
        <h3 className="mt-1 text-lg font-medium text-ink">{p.title}</h3>
        <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" /> {p.location}</div>
      </div>
    </Link>
  );
}
