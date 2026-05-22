import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import { clients, documents } from "@/lib/db/schema";
import { PageHeader } from "@/components/brand/page-header";
import { Eyebrow } from "@/components/brand/eyebrow";
import { formatDate, formatFolio, formatMoney } from "@/lib/format";
import { ClientForm } from "../client-form";
import { EstadoBadge } from "../../documentos/estado-badge";

export const metadata = { title: "Editar cliente" };

export default async function EditarClientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isFinite(numeric)) notFound();

  const [client] = await db.select().from(clients).where(eq(clients.id, numeric)).limit(1);
  if (!client) notFound();

  const [docs, [resumen]] = await Promise.all([
    db
      .select({
        id: documents.id,
        folio: documents.folio,
        tipo: documents.tipo,
        afecto: documents.afecto,
        estado: documents.estado,
        fechaEmision: documents.fechaEmision,
        moneda: documents.moneda,
        total: documents.total,
      })
      .from(documents)
      .where(eq(documents.clientId, numeric))
      .orderBy(desc(documents.fechaEmision), desc(documents.id))
      .limit(50),
    db
      .select({
        facturado: sql<string>`COALESCE(SUM(CASE WHEN estado != 'anulada' THEN total::numeric * tipo_cambio_clp::numeric ELSE 0 END), 0)`,
        porCobrar: sql<string>`COALESCE(SUM(CASE WHEN estado IN ('emitida','vencida') THEN total::numeric * tipo_cambio_clp::numeric ELSE 0 END), 0)`,
      })
      .from(documents)
      .where(eq(documents.clientId, numeric)),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Cartera"
        title={
          <>
            Editar <span className="text-azul">{client.razonSocial}.</span>
          </>
        }
        description={client.rut}
      />
      <section className="space-y-10 px-6 py-10 sm:px-10">
        <ClientForm client={client} />

        <div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Eyebrow>Historial de documentos</Eyebrow>
            <div className="flex gap-6 font-mono text-[11px] text-gris">
              <span>
                Facturado:{" "}
                <span className="text-hueso">{formatMoney(Number(resumen?.facturado ?? 0))}</span>
              </span>
              <span>
                Por cobrar:{" "}
                <span className="text-azul">{formatMoney(Number(resumen?.porCobrar ?? 0))}</span>
              </span>
            </div>
          </div>

          {docs.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-white/10 bg-carbon px-5 py-8 text-center font-mono text-xs text-gris">
              Este cliente aún no tiene documentos emitidos.
            </p>
          ) : (
            <div className="mt-4 overflow-hidden rounded-lg border border-white/8">
              <table className="min-w-full divide-y divide-white/8 text-sm">
                <thead className="bg-carbon">
                  <tr>
                    <th className="px-4 py-3 text-left font-mono text-[10px] tracking-[0.18em] text-gris uppercase">Folio</th>
                    <th className="px-4 py-3 text-left font-mono text-[10px] tracking-[0.18em] text-gris uppercase">Tipo</th>
                    <th className="px-4 py-3 text-left font-mono text-[10px] tracking-[0.18em] text-gris uppercase">Emisión</th>
                    <th className="px-4 py-3 text-right font-mono text-[10px] tracking-[0.18em] text-gris uppercase">Total</th>
                    <th className="px-4 py-3 text-left font-mono text-[10px] tracking-[0.18em] text-gris uppercase">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6 bg-negro">
                  {docs.map((d) => (
                    <tr key={d.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-mono text-xs">
                        <Link href={`/documentos/${d.id}`} className="text-azul hover:underline">
                          {formatFolio(d.folio)}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.15em] text-gris">
                        {d.tipo === "factura" ? (d.afecto ? "Factura afecta" : "Factura exenta") : "Boleta"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-gris">{formatDate(d.fechaEmision)}</td>
                      <td className="px-4 py-3 text-right font-mono text-hueso">{formatMoney(d.total, d.moneda)}</td>
                      <td className="px-4 py-3">
                        <EstadoBadge estado={d.estado} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
