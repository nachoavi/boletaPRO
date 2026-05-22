export const IVA_RATE = 0.19;

export type LineInput = {
  cantidad: number;
  precioUnit: number;
  afectoIva: boolean;
};

export type Totals = {
  subtotal: number;
  iva: number;
  total: number;
};

/** Calcula subtotal por línea (sin IVA). */
export function lineSubtotal(line: LineInput): number {
  return Math.round(line.cantidad * line.precioUnit * 100) / 100;
}

/** Suma totales de un documento, separando neto afecto, exento e IVA. */
export function computeTotals(lines: LineInput[]): Totals {
  let neto = 0;
  let exento = 0;
  for (const line of lines) {
    const sub = lineSubtotal(line);
    if (line.afectoIva) neto += sub;
    else exento += sub;
  }
  const iva = Math.round(neto * IVA_RATE);
  const subtotal = Math.round((neto + exento) * 100) / 100;
  const total = subtotal + iva;
  return { subtotal, iva, total };
}
