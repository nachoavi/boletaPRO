"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/lib/db";
import {
  documentItems,
  documents,
  estadoCotizacionEnum,
  folioCounters,
  monedaEnum,
  quoteItems,
  quotes,
  tipoDocumentoEnum,
} from "@/lib/db/schema";
import { computeTotals, lineSubtotal } from "@/lib/totals";
import { getTipoCambioClp } from "@/lib/indicadores";
import { folioKeyForDocument, nextFolio } from "@/lib/folios";
import { requireUser } from "@/lib/require-auth";

const itemSchema = z.object({
  descripcion: z.string().min(1, "Requerido"),
  cantidad: z.coerce.number().positive("Cantidad > 0"),
  precioUnit: z.coerce.number().nonnegative("Precio ≥ 0"),
  afectoIva: z.boolean(),
});

const schema = z.object({
  clientId: z.coerce.number().int().positive(),
  moneda: z.enum(monedaEnum.enumValues),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  validezDias: z.coerce.number().int().positive().max(365),
  notas: z.string().optional(),
  items: z.array(itemSchema).min(1, "Agrega al menos un ítem"),
});

export type CreateQuoteResult =
  | { ok: true; id: number }
  | { ok: false; message: string };

export async function createQuote(formData: FormData): Promise<CreateQuoteResult> {
  await requireUser();
  const raw = {
    clientId: formData.get("clientId"),
    moneda: formData.get("moneda"),
    fecha: formData.get("fecha"),
    validezDias: formData.get("validezDias"),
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
  const folio = await nextFolio("cotizacion");

  const [quote] = await db
    .insert(quotes)
    .values({
      folio,
      clientId: data.clientId,
      fecha: data.fecha,
      validezDias: data.validezDias,
      estado: "borrador",
      moneda: data.moneda,
      tipoCambioClp: String(tipoCambio),
      subtotal: String(totals.subtotal),
      iva: String(totals.iva),
      total: String(totals.total),
      notas: data.notas || null,
    })
    .returning({ id: quotes.id });

  await db.insert(quoteItems).values(
    data.items.map((item, idx) => ({
      quoteId: quote.id,
      orden: idx + 1,
      descripcion: item.descripcion,
      cantidad: String(item.cantidad),
      precioUnit: String(item.precioUnit),
      afectoIva: item.afectoIva,
      subtotal: String(lineSubtotal(item)),
    })),
  );

  revalidatePath("/cotizaciones");
  redirect(`/cotizaciones/${quote.id}`);
}

export async function setQuoteEstado(
  id: number,
  estado: (typeof estadoCotizacionEnum.enumValues)[number],
) {
  await requireUser();
  await db
    .update(quotes)
    .set({ estado, updatedAt: new Date() })
    .where(eq(quotes.id, id));
  revalidatePath("/cotizaciones");
  revalidatePath(`/cotizaciones/${id}`);
}

const convertSchema = z.object({
  tipo: z.enum(tipoDocumentoEnum.enumValues),
  afecto: z.coerce.boolean(),
  fechaEmision: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  fechaVencimiento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
});

/** Convierte una cotización aceptada en factura/boleta, copiando ítems. */
export async function convertQuote(quoteId: number, formData: FormData) {
  await requireUser();
  const parsed = convertSchema.safeParse({
    tipo: formData.get("tipo"),
    afecto: formData.get("afecto") === "true" || formData.get("afecto") === "on",
    fechaEmision: formData.get("fechaEmision"),
    fechaVencimiento: formData.get("fechaVencimiento") || "",
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Datos inválidos");
  }
  const { tipo, afecto, fechaEmision, fechaVencimiento } = parsed.data;

  const [quote] = await db.select().from(quotes).where(eq(quotes.id, quoteId)).limit(1);
  if (!quote) throw new Error("Cotización no encontrada");
  if (quote.documentId) throw new Error("Esta cotización ya fue convertida");

  const srcItems = await db
    .select()
    .from(quoteItems)
    .where(eq(quoteItems.quoteId, quoteId))
    .orderBy(quoteItems.orden);

  // Si la factura es exenta, todos los ítems pasan a exento.
  const lines = srcItems.map((it) => ({
    descripcion: it.descripcion,
    cantidad: Number(it.cantidad),
    precioUnit: Number(it.precioUnit),
    afectoIva: tipo === "factura" && !afecto ? false : it.afectoIva,
  }));
  const totals = computeTotals(lines);

  const folioKey = folioKeyForDocument(tipo, afecto);

  const newDocId = await db.transaction(async (tx) => {
    const [folioRow] = await tx
      .update(folioCounters)
      .set({ ultimoNumero: sql`${folioCounters.ultimoNumero} + 1` })
      .where(eq(folioCounters.tipo, folioKey))
      .returning({ n: folioCounters.ultimoNumero });
    if (!folioRow) throw new Error(`Folio counter '${folioKey}' no inicializado.`);

    const [doc] = await tx
      .insert(documents)
      .values({
        folio: folioRow.n,
        tipo,
        afecto,
        clientId: quote.clientId,
        quoteId: quote.id,
        fechaEmision,
        fechaVencimiento: fechaVencimiento || null,
        moneda: quote.moneda,
        tipoCambioClp: quote.tipoCambioClp,
        subtotal: String(totals.subtotal),
        iva: String(totals.iva),
        total: String(totals.total),
        estado: "emitida",
        notas: quote.notas,
      })
      .returning({ id: documents.id });

    await tx.insert(documentItems).values(
      lines.map((line, idx) => ({
        documentId: doc.id,
        orden: idx + 1,
        descripcion: line.descripcion,
        cantidad: String(line.cantidad),
        precioUnit: String(line.precioUnit),
        afectoIva: line.afectoIva,
        subtotal: String(lineSubtotal(line)),
      })),
    );

    await tx
      .update(quotes)
      .set({ estado: "convertida", documentId: doc.id, updatedAt: new Date() })
      .where(eq(quotes.id, quote.id));

    return doc.id;
  });

  revalidatePath("/cotizaciones");
  revalidatePath(`/cotizaciones/${quoteId}`);
  revalidatePath("/documentos");
  revalidatePath("/");
  redirect(`/documentos/${newDocId}`);
}
