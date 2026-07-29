import { cn } from "@/lib/utils";
import type { PropertyStatus } from "@/config/propertyTypeFields";

const styles: Record<PropertyStatus, string> = {
  available: "bg-success/15 text-[color:var(--success)] ring-[color:var(--success)]/30",
  reserved: "bg-warning/15 text-[color:var(--warning)] ring-[color:var(--warning)]/30",
  sold: "bg-sold/15 text-[color:var(--sold)] ring-[color:var(--sold)]/30",
};
const labels: Record<PropertyStatus, string> = {
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
};

export function StatusBadge({ status, className }: { status: PropertyStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        styles[status],
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {labels[status]}
    </span>
  );
}
