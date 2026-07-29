import { Link } from "react-router-dom";
import { Bed, Bath, Ruler, MapPin } from "lucide-react";
import type { Property } from "@/data/properties";
import { propertyTypeLabels, showsBedBath, type PropertyType } from "@/config/propertyTypeFields";
import { StatusBadge } from "./StatusBadge";
import { formatETB } from "@/lib/format";
import { resolveImageUrl } from "@/lib/api";

export function PropertyCard({ p }: { p: Property }) {
  return (
    <Link
      to={`/properties/${p.id}`}
      className="group block overflow-hidden rounded-2xl bg-surface shadow-soft transition-all duration-300 hover:shadow-lift hover:-translate-y-0.5"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={resolveImageUrl(p.cover_image)}
          alt={`${p.title}, ${p.location}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <StatusBadge status={p.status} className="bg-white/95 backdrop-blur" />
        </div>
        <div className="absolute right-3 top-3">
          <span className="rounded-full bg-ink/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
            {propertyTypeLabels[p.type as PropertyType] ?? p.type}
          </span>
        </div>
      </div>
      <div className="p-5">
        <div className="text-xl font-semibold text-primary">{formatETB(p.price)}</div>
        <h3 className="mt-1 line-clamp-1 text-base font-medium text-foreground">{p.title}</h3>
        <div className="mt-1.5 flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          <span className="line-clamp-1">{p.location}</span>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-border pt-4 text-sm text-muted-foreground">
          {showsBedBath(p.type as PropertyType) && p.bedrooms != null && (
            <span className="inline-flex items-center gap-1.5">
              <Bed className="h-4 w-4" /> {p.bedrooms}
            </span>
          )}
          {showsBedBath(p.type as PropertyType) && p.bathrooms != null && (
            <span className="inline-flex items-center gap-1.5">
              <Bath className="h-4 w-4" /> {p.bathrooms}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Ruler className="h-4 w-4" /> {p.size_sqm} m²
          </span>
        </div>
      </div>
    </Link>
  );
}
