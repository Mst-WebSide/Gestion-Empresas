export function formatCLP(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) return "$0";
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("es-CL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

export function monthLabel(date: Date) {
  return new Intl.DateTimeFormat("es-CL", { month: "short", year: "2-digit" })
    .format(date)
    .replace(".", "");
}
