import Link from "next/link";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";

import { db } from "@/lib/db";
import { clients, documentItems, documents } from "@/lib/db/schema";
import { PageHeader } from "@/components/brand/page-header";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate, formatFolio, formatMoney } from "@/lib/format";
import { EstadoBadge } from "../estado-badge";
import { annulDocument, markPaid } from "../actions";

export const metadata = { title: "Documento" };

export default async function DocumentoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isFinite(numeric)) notFound();

  const [row] = await db
    .select({
      doc: documents,
      cliente: clients,
    })
    .from(documents)
    .leftJoin(clients, eq(documents.clientId, clients.id))
    .where(eq(documents.id, numeric))
    .limit(1);

  if (!row) notFound();
  const { doc, cliente } = row;

  const items = await db.select().from(documentItems).where(eq(documentItems.documentId, doc.id));

  const tipoLabel =
    doc.tipo === "factura" ? (doc.afecto ? "Factura afecta" : "Factura exenta") : "Boleta";

  const totalClp = Number(doc.total) * Number(doc.tipoCambioClp);

  return (
    <div>
      <PageHeader
        eyebrow={tipoLabel}
        title={
          <>
            <span className="text-azul">{formatFolio(doc.folio)}</span> · {cliente?.razonSocial}
          </>
        }
        description={`${cliente?.rut} · Emitida el ${formatDate(doc.fechaEmision)}`}
        actions={
          <Button
            asChild
            size="lg"
            className="h-12 rounded-full bg-azul px-6 font-mono text-[12px] font-semibold tracking-[0.13em] text-white uppercase hover:bg-[#1b6cba]"
          >
            <Link href={`/api/documentos/${doc.id}/pdf`} target="_blank">
              <Download className="size-4" />
              Descargar PDF
            </Link>
          </Button>
        }
      />

      <section className="space-y-6 px-6 py-10 sm:px-10">
        <div className="grid gap-4 sm:grid-cols-4">
          <Info label="Estado">
            <EstadoBadge estado={doc.estado} />
          </Info>
          <Info label="Moneda">{doc.moneda}</Info>
          <Info label="Tipo cambio (CLP)">
            <span className="font-mono">{Number(doc.tipoCambioClp).toLocaleString("es-CL")}</span>
          </Info>
          <Info label="Vencimiento">{formatDate(doc.fechaVencimiento)}</Info>
        </div>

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
                  <Td className="text-right font-mono text-gris">{Number(it.cantidad).toLocaleString("es-CL")}</Td>
                  <Td className="text-right font-mono text-gris">{formatMoney(it.precioUnit, doc.moneda)}</Td>
                  <Td className="font-mono text-[11px] text-gris">{it.afectoIva ? "Sí" : "No"}</Td>
                  <Td className="text-right font-mono text-hueso">{formatMoney(it.subtotal, doc.moneda)}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <dl className="grid w-full max-w-sm gap-1 rounded-lg border border-white/8 bg-carbon p-5 font-mono text-sm">
            <Row label="Subtotal" value={formatMoney(doc.subtotal, doc.moneda)} />
            <Row label="IVA (19%)" value={formatMoney(doc.iva, doc.moneda)} />
            <Row label="Total" value={formatMoney(doc.total, doc.moneda)} accent />
            {doc.moneda !== "CLP" && (
              <p className="mt-2 text-right font-mono text-[11px] text-gris">
                ≈ {formatMoney(totalClp, "CLP")} al tipo de cambio del día
              </p>
            )}
          </dl>
        </div>

        {doc.estado !== "anulada" && (
          <div className="grid gap-4 rounded-lg border border-white/8 bg-carbon p-6 sm:grid-cols-2">
            {doc.estado !== "pagada" && (
              <form
                action={async (fd) => {
                  "use server";
                  await markPaid(doc.id, fd);
                }}
                className="grid gap-3"
              >
                <Eyebrow>Marcar como pagada</Eyebrow>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="font-mono text-[10px] uppercase tracking-[0.18em] text-gris">Fecha pago</Label>
                    <Input
                      name="fechaPago"
                      type="date"
                      defaultValue={new Date().toISOString().slice(0, 10)}
                      className="mt-1 h-10 border-white/14 bg-negro/60 font-mono text-hueso"
                    />
                  </div>
                  <div>
                    <Label className="font-mono text-[10px] uppercase tracking-[0.18em] text-gris">Método</Label>
                    <Input
                      name="metodoPago"
                      placeholder="Transferencia, etc."
                      className="mt-1 h-10 border-white/14 bg-negro/60 text-hueso"
                    />
                  </div>
                </div>
                <Button type="submit" className="self-start bg-azul text-white hover:bg-[#1b6cba]">
                  Confirmar pago
                </Button>
              </form>
            )}

            <form
              action={async () => {
                "use server";
                await annulDocument(doc.id);
              }}
              className="grid gap-3"
            >
              <Eyebrow>Anular documento</Eyebrow>
              <p className="text-xs text-gris">
                Marca el documento como anulado para que deje de contar en métricas. El folio queda registrado.
              </p>
              <Button type="submit" variant="destructive" className="self-start">
                Anular
              </Button>
            </form>
          </div>
        )}

        {doc.notas && (
          <div className="rounded-lg border border-white/8 bg-carbon p-5">
            <Eyebrow>Notas</Eyebrow>
            <p className="mt-3 text-sm whitespace-pre-wrap text-hueso">{doc.notas}</p>
          </div>
        )}
      </section>
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-white/8 bg-carbon p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gris">{label}</p>
      <div className="mt-2 text-sm text-hueso">{children}</div>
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
