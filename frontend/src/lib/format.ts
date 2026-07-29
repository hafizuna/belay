export function formatETB(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 0,
  })
    .format(n)
    .replace("ETB", "ETB ");
}
