import Link from "next/link";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { db } from "@/lib/db";
import { clients, quoteItems, quotes } from "@/lib/db/schema";
import { PageHeader } from "@/components/brand/page-header";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Button } from "@/components/ui/button";
import { formatDate, formatFolio, formatMoney } from "@/lib/format";
import { QuoteEstadoBadge } from "../estado-badge";
import { ConvertForm } from "../convert-form";
import { setQuoteEstado } from "../actions";

export const metadata = { title: "Cotización" };

export default async function CotizacionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isFinite(numeric)) notFound();

  const [row] = await db
    .select({ quote: quotes, cliente: clients })
    .from(quotes)
    .leftJoin(clients, eq(quotes.clientId, clients.id))
    .where(eq(quotes.id, numeric))
    .limit(1);

  if (!row || !row.cliente) notFound();
  const { quote, cliente } = row;

  const items = await db
    .select()
    .from(quoteItems)
    .where(eq(quoteItems.quoteId, quote.id))
    .orderBy(quoteItems.orden);

  const yaConvertida = quote.estado === "convertida" || quote.documentId !== null;

  return (
    <div>
      <PageHeader
        eyebrow="Cotización"
        title={
          <>
            <span className="text-azul">C{formatFolio(quote.folio)}</span> · {cliente.razonSocial}
          </>
        }
        description={`${cliente.rut} · ${formatDate(quote.fecha)} · válida ${quote.validezDias} días`}
        actions={<QuoteEstadoBadge estado={quote.estado} />}
      />

      <section className="space-y-6 px-6 py-10 sm:px-10">
        {/* Acciones de estado */}
        {!yaConvertida && (
          <div className="flex flex-wrap gap-2">
            {(["enviada", "aceptada", "rechazada"] as const).map((target) => (
              <form
                key={target}
                action={async () => {
                  "use server";
                  await setQuoteEstado(quote.id, target);
                }}
              >
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  className="border-white/15 font-mono text-[11px] uppercase tracking-[0.13em] text-gris hover:text-hueso"
                >
                  Marcar {target}
                </Button>
              </form>
            ))}
          </div>
        )}

        {/* Ítems */}
        <div className="overflow-hidden rounded-lg border border-white/8">
          <table className="min-w-full divide-y divide-white/8 text-sm">
            <thead className="bg-carbon">
              <tr>
                <Th>#</Th>
                <Th>Descripción</Th>
                <Th className="text-right">Cant.</Th>
                <Th className="text-right">Precio</Th>
                <Th>IVA</Th>
                <Th className="text-right">Subtotal</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6 bg-negro">
              {items.map((it) => (
                <tr key={it.id}>
                  <Td className="font-mono text-xs text-gris">{it.orden}</Td>
                  <Td className="text-hueso">{it.descripcion}</Td>
                  <Td className="text-right font-mono text-gris">
                    {Number(it.cantidad).toLocaleString("es-CL")}
                  </Td>
                  <Td className="text-right font-mono text-gris">{formatMoney(it.precioUnit, quote.moneda)}</Td>
                  <Td className="font-mono text-[11px] text-gris">{it.afectoIva ? "Sí" : "No"}</Td>
                  <Td className="text-right font-mono text-hueso">{formatMoney(it.subtotal, quote.moneda)}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <dl className="grid w-full max-w-sm gap-1 rounded-lg border border-white/8 bg-carbon p-5 font-mono text-sm">
            <Row label="Subtotal" value={formatMoney(quote.subtotal, quote.moneda)} />
            <Row label="IVA (19%)" value={formatMoney(quote.iva, quote.moneda)} />
            <Row label="Total" value={formatMoney(quote.total, quote.moneda)} accent />
          </dl>
        </div>

        {/* Conversión */}
        {yaConvertida ? (
          <div className="flex items-center justify-between gap-4 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.04] p-6">
            <p className="text-sm text-hueso">Esta cotización ya fue convertida en documento.</p>
            {quote.documentId && (
              <Button
                asChild
                className="rounded-full bg-azul px-5 font-mono text-[12px] font-semibold tracking-[0.13em] text-white uppercase hover:bg-[#1b6cba]"
              >
                <Link href={`/documentos/${quote.documentId}`}>
                  Ver documento <ArrowRight className="size-4" />
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <ConvertForm quoteId={quote.id} />
        )}

        {quote.notas && (
          <div className="rounded-lg border border-white/8 bg-carbon p-5">
            <Eyebrow>Notas</Eyebrow>
            <p className="mt-3 text-sm whitespace-pre-wrap text-hueso">{quote.notas}</p>
          </div>
        )}
      </section>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`flex justify-between gap-8 ${accent ? "mt-1 border-t border-white/10 pt-2 text-base" : ""}`}>
      <dt className="text-gris">{label}</dt>
      <dd className={accent ? "font-bold text-azul" : "text-hueso"}>{value}</dd>
    </div>
  );
}

function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <th
      className={`px-4 py-3 text-left font-mono text-[10px] font-medium tracking-[0.18em] text-gris uppercase ${className ?? ""}`}
    >
      {children}
    </th>
  );
}

function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 ${className ?? ""}`}>{children}</td>;
}
