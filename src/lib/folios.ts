import { eq, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { folioCounters } from "@/lib/db/schema";
import type { TipoDocumento } from "@/lib/db/schema";

type TipoFolio = "factura_afecta" | "factura_exenta" | "boleta" | "cotizacion";

/** Resuelve el correlativo correspondiente para un documento. */
export function folioKeyForDocument(tipo: TipoDocumento, afecto: boolean): TipoFolio {
  if (tipo === "boleta") return "boleta";
  return afecto ? "factura_afecta" : "factura_exenta";
}

/**
 * Incrementa el contador y retorna el siguiente número de folio.
 * Operación atómica vía `UPDATE ... RETURNING`.
 */
export async function nextFolio(tipo: TipoFolio): Promise<number> {
  const [row] = await db
    .update(folioCounters)
    .set({ ultimoNumero: sql`${folioCounters.ultimoNumero} + 1` })
    .where(eq(folioCounters.tipo, tipo))
    .returning({ n: folioCounters.ultimoNumero });

  if (!row) {
    throw new Error(`Folio counter '${tipo}' no inicializado. Corre pnpm db:seed.`);
  }
  return row.n;
}
