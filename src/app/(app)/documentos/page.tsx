import Link from "next/link";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { Plus } from "lucide-react";

import { db } from "@/lib/db";
import {
  clients,
  documents,
  estadoDocumentoEnum,
  tipoDocumentoEnum,
} from "@/lib/db/schema";
import { PageHeader } from "@/components/brand/page-header";
import { CtaButton } from "@/components/brand/cta-button";
import { formatDate, formatFolio, formatMoney } from "@/lib/format";
import { EstadoBadge } from "./estado-badge";
import { FilterBar } from "./filter-bar";

export const metadata = { title: "Documentos" };

type SearchParams = Promise<{ estado?: string; tipo?: string; q?: string }>;

export default async function DocumentosPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { estado, tipo, q } = await searchParams;

  const conditions = [];
  if (estado && (estadoDocumentoEnum.enumValues as readonly string[]).includes(estado)) {
    conditions.push(eq(documents.estado, estado as (typeof estadoDocumentoEnum.enumValues)[number]));
  }
  if (tipo && (tipoDocumentoEnum.enumValues as readonly string[]).includes(tipo)) {
    conditions.push(eq(documents.tipo, tipo as (typeof tipoDocumentoEnum.enumValues)[number]));
  }
  const term = q?.trim();
  if (term) {
    // busca por razón social, RUT o folio exacto (si el término es numérico)
    const folioNum = /^\d+$/.test(term) ? Number(term) : null;
    conditions.push(
      or(
        ilike(clients.razonSocial, `%${term}%`),
        ilike(clients.rut, `%${term}%`),
        ...(folioNum !== null ? [eq(documents.folio, folioNum)] : []),
      ),
    );
  }

  const rows = await db
    .select({
      id: documents.id,
      folio: documents.folio,
      tipo: documents.tipo,
      afecto: documents.afecto,
      estado: documents.estado,
      fechaEmision: documents.fechaEmision,
      moneda: documents.moneda,
      total: documents.total,
      cliente: clients.razonSocial,
      rut: clients.rut,
    })
    .from(documents)
    .leftJoin(clients, eq(documents.clientId, clients.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(documents.fechaEmision), desc(documents.id))
    .limit(200);

  const hasFilters = Boolean(estado || tipo || term);

  return (
    <div>
      <PageHeader
        eyebrow="Emisión"
        title={
          <>
            Boletas y <span className="text-azul">facturas.</span>
          </>
        }
        description={
          hasFilters
            ? `${rows.length} resultado${rows.length === 1 ? "" : "s"}.`
            : `${rows.length} documento${rows.length === 1 ? "" : "s"} emitido${rows.length === 1 ? "" : "s"}.`
        }
        actions={
          <CtaButton href="/documentos/nuevo" showArrow={false}>
            <Plus className="size-4" /> Nuevo documento
          </CtaButton>
        }
      />

      <section className="px-6 py-10 sm:px-10">
        <FilterBar />
        {rows.length === 0 ? (
          hasFilters ? (
            <div className="rounded-lg border border-dashed border-white/10 bg-carbon px-6 py-16 text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Sin resultados</p>
              <p className="mt-3 text-hueso">Ningún documento coincide con los filtros.</p>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-white/10 bg-carbon px-6 py-16 text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Sin documentos</p>
              <p className="mt-3 text-hueso">Emite tu primer documento.</p>
              <div className="mt-6 flex justify-center">
                <CtaButton href="/documentos/nuevo">Emitir documento</CtaButton>
              </div>
            </div>
          )
        ) : (
          <div className="overflow-hidden rounded-lg border border-white/8">
            <table className="min-w-full divide-y divide-white/8 text-sm">
              <thead className="bg-carbon">
                <tr>
                  <Th>Folio</Th>
                  <Th>Tipo</Th>
                  <Th>Cliente</Th>
                  <Th>Emisión</Th>
                  <Th className="text-right">Total</Th>
                  <Th>Estado</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6 bg-negro">
                {rows.map((d) => (
                  <tr key={d.id} className="hover:bg-white/[0.02]">
                    <Td className="font-mono text-xs">
                      <Link href={`/documentos/${d.id}`} className="text-azul hover:underline">
                        {formatFolio(d.folio)}
                      </Link>
                    </Td>
                    <Td className="font-mono text-[11px] uppercase tracking-[0.15em] text-gris">
                      {d.tipo === "factura" ? (d.afecto ? "Factura afecta" : "Factura exenta") : "Boleta"}
                    </Td>
                    <Td>
                      <div className="text-hueso">{d.cliente}</div>
                      <div className="font-mono text-[11px] text-gris">{d.rut}</div>
                    </Td>
                    <Td className="font-mono text-xs text-gris">{formatDate(d.fechaEmision)}</Td>
                    <Td className="text-right font-mono text-hueso">{formatMoney(d.total, d.moneda)}</Td>
                    <Td>
                      <EstadoBadge estado={d.estado} />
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
