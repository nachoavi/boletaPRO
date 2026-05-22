"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/lib/db";
import {
  documentItems,
  documents,
  folioCounters,
  monedaEnum,
  tipoDocumentoEnum,
} from "@/lib/db/schema";
import { computeTotals, lineSubtotal } from "@/lib/totals";
import { getTipoCambioClp } from "@/lib/indicadores";
import { folioKeyForDocument } from "@/lib/folios";
import { requireUser } from "@/lib/require-auth";

const itemSchema = z.object({
  descripcion: z.string().min(1, "Requerido"),
  cantidad: z.coerce.number().positive("Cantidad > 0"),
  precioUnit: z.coerce.number().nonnegative("Precio ≥ 0"),
  afectoIva: z.boolean(),
});

const schema = z.object({
  clientId: z.coerce.number().int().positive(),
  tipo: z.enum(tipoDocumentoEnum.enumValues),
  afecto: z.coerce.boolean(),
  moneda: z.enum(monedaEnum.enumValues),
  fechaEmision: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  fechaVencimiento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  notas: z.string().optional(),
  items: z.array(itemSchema).min(1, "Agrega al menos un ítem"),
});

export type CreateDocResult =
  | { ok: true; id: number }
  | { ok: false; message: string };

export async function createDocument(formData: FormData): Promise<CreateDocResult> {
  await requireUser();
  const raw = {
    clientId: formData.get("clientId"),
    tipo: formData.get("tipo"),
    afecto: formData.get("afecto") === "true" || formData.get("afecto") === "on",
    moneda: formData.get("moneda"),
    fechaEmision: formData.get("fechaEmision"),
    fechaVencimiento: formData.get("fechaVencimiento") || "",
    notas: formData.get("notas") ?? "",
    items: JSON.parse(String(formData.get("items") ?? "[]")) as unknown,
  };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const data = parsed.data;
  const tipoCambio = data.moneda === "CLP" ? 1 : await getTipoCambioClp(data.moneda);
  const totals = computeTotals(data.items);

  const folioKey = folioKeyForDocument(data.tipo, data.afecto);

  const inserted = await db.transaction(async (tx) => {
    const [folioRow] = await tx
      .update(folioCounters)
      .set({ ultimoNumero: sql`${folioCounters.ultimoNumero} + 1` })
      .where(eq(folioCounters.tipo, folioKey))
      .returning({ n: folioCounters.ultimoNumero });

    if (!folioRow) {
      throw new Error(`Folio counter '${folioKey}' no inicializado.`);
    }

    const [doc] = await tx
      .insert(documents)
      .values({
        folio: folioRow.n,
        tipo: data.tipo,
        afecto: data.afecto,
        clientId: data.clientId,
        fechaEmision: data.fechaEmision,
        fechaVencimiento: data.fechaVencimiento || null,
        moneda: data.moneda,
        tipoCambioClp: String(tipoCambio),
        subtotal: String(totals.subtotal),
        iva: String(totals.iva),
        total: String(totals.total),
        estado: "emitida",
        notas: data.notas || null,
      })
      .returning({ id: documents.id });

    await tx.insert(documentItems).values(
      data.items.map((item, idx) => ({
        documentId: doc.id,
        orden: idx + 1,
        descripcion: item.descripcion,
        cantidad: String(item.cantidad),
        precioUnit: String(item.precioUnit),
        afectoIva: item.afectoIva,
        subtotal: String(lineSubtotal(item)),
      })),
    );

    return doc;
  });

  revalidatePath("/documentos");
  revalidatePath("/");
  redirect(`/documentos/${inserted.id}`);
}

export async function markPaid(id: number, formData?: FormData) {
  await requireUser();
  const fechaPago =
    (formData && String(formData.get("fechaPago") ?? "")) ||
    new Date().toISOString().slice(0, 10);
  const metodoPago =
    (formData && String(formData.get("metodoPago") ?? "")) || null;

  await db
    .update(documents)
    .set({
      estado: "pagada",
      fechaPago,
      metodoPago: metodoPago || null,
      updatedAt: new Date(),
    })
    .where(eq(documents.id, id));

  revalidatePath("/documentos");
  revalidatePath(`/documentos/${id}`);
  revalidatePath("/");
}

export async function annulDocument(id: number) {
  await requireUser();
  await db
    .update(documents)
    .set({ estado: "anulada", updatedAt: new Date() })
    .where(eq(documents.id, id));

  revalidatePath("/documentos");
  revalidatePath(`/documentos/${id}`);
  revalidatePath("/");
}
