import type { Moneda } from "@/lib/db/schema";

const FORMATTERS: Record<Moneda, Intl.NumberFormat> = {
  CLP: new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }),
  USD: new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }),
  UF: new Intl.NumberFormat("es-CL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }),
};

export function formatMoney(value: number | string, moneda: Moneda = "CLP"): string {
  const num = typeof value === "string" ? Number(value) : value;
  if (moneda === "UF") return `UF ${FORMATTERS.UF.format(num)}`;
  return FORMATTERS[moneda].format(num);
}

const DATE_FMT = new Intl.DateTimeFormat("es-CL", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function formatDate(input: Date | string | null | undefined): string {
  if (!input) return "—";
  const d = typeof input === "string" ? new Date(input) : input;
  return DATE_FMT.format(d);
}

export function formatFolio(folio: number): string {
  return `N° ${folio.toString().padStart(6, "0")}`;
}
