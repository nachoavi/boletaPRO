import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Plus } from "lucide-react";

import { db } from "@/lib/db";
import { clients, quotes } from "@/lib/db/schema";
import { PageHeader } from "@/components/brand/page-header";
import { CtaButton } from "@/components/brand/cta-button";
import { formatDate, formatFolio, formatMoney } from "@/lib/format";
import { QuoteEstadoBadge } from "./estado-badge";

export const metadata = { title: "Cotizaciones" };

export default async function CotizacionesPage() {
  const rows = await db
    .select({
      id: quotes.id,
      folio: quotes.folio,
      estado: quotes.estado,
      fecha: quotes.fecha,
      moneda: quotes.moneda,
      total: quotes.total,
      documentId: quotes.documentId,
      cliente: clients.razonSocial,
      rut: clients.rut,
    })
    .from(quotes)
    .leftJoin(clients, eq(quotes.clientId, clients.id))
    .orderBy(desc(quotes.fecha), desc(quotes.id))
    .limit(200);

  return (
    <div>
      <PageHeader
        eyebrow="Presupuestos"
        title={
          <>
            Tus <span className="text-azul">cotizaciones.</span>
          </>
        }
        description="Presupuestos previos a la facturación. Convertibles a factura/boleta con un click."
        actions={
          <CtaButton href="/cotizaciones/nuevo" showArrow={false}>
            <Plus className="size-4" /> Nueva cotización
          </CtaButton>
        }
      />

      <section className="px-6 py-10 sm:px-10">
        {rows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/10 bg-carbon px-6 py-16 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Sin cotizaciones</p>
            <p className="mt-3 text-hueso">Crea tu primer presupuesto.</p>
            <div className="mt-6 flex justify-center">
              <CtaButton href="/cotizaciones/nuevo">Crear cotización</CtaButton>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-white/8">
            <table className="min-w-full divide-y divide-white/8 text-sm">
              <thead className="bg-carbon">
                <tr>
                  <Th>Folio</Th>
                  <Th>Cliente</Th>
                  <Th>Fecha</Th>
                  <Th className="text-right">Total</Th>
                  <Th>Estado</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6 bg-negro">
                {rows.map((q) => (
                  <tr key={q.id} className="hover:bg-white/[0.02]">
                    <Td className="font-mono text-xs">
                      <Link href={`/cotizaciones/${q.id}`} className="text-azul hover:underline">
                        C{formatFolio(q.folio)}
                      </Link>
                    </Td>
                    <Td>
                      <div className="text-hueso">{q.cliente}</div>
                      <div className="font-mono text-[11px] text-gris">{q.rut}</div>
                    </Td>
                    <Td className="font-mono text-xs text-gris">{formatDate(q.fecha)}</Td>
                    <Td className="text-right font-mono text-hueso">{formatMoney(q.total, q.moneda)}</Td>
                    <Td>
                      <QuoteEstadoBadge estado={q.estado} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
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
