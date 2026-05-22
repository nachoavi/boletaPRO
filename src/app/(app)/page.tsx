import Link from "next/link";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { clients, documents, quotes } from "@/lib/db/schema";
import { Eyebrow } from "@/components/brand/eyebrow";
import { CtaButton } from "@/components/brand/cta-button";
import { PageHeader } from "@/components/brand/page-header";
import { formatMoney } from "@/lib/format";

function startOfMonth(d = new Date()): string {
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
}
function endOfMonth(d = new Date()): string {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().slice(0, 10);
}

async function getDashboardStats() {
  const start = startOfMonth();
  const end = endOfMonth();

  const mesRows = await db
    .select({
      facturado: sql<string>`COALESCE(SUM(total::numeric * tipo_cambio_clp::numeric), 0)`,
      cobrado: sql<string>`COALESCE(SUM(CASE WHEN estado = 'pagada' THEN total::numeric * tipo_cambio_clp::numeric ELSE 0 END), 0)`,
      cuenta: sql<number>`COUNT(*)::int`,
    })
    .from(documents)
    .where(
      and(
        gte(documents.fechaEmision, start),
        lte(documents.fechaEmision, end),
        sql`estado != 'anulada'`,
      ),
    );

  const pendientesRows = await db
    .select({
      monto: sql<string>`COALESCE(SUM(total::numeric * tipo_cambio_clp::numeric), 0)`,
      cuenta: sql<number>`COUNT(*)::int`,
    })
    .from(documents)
    .where(sql`estado IN ('emitida', 'vencida')`);

  // Conversión: convertidas / cotizaciones gestionadas (excluye borradores)
  const convRows = await db
    .select({
      gestionadas: sql<number>`COUNT(*) FILTER (WHERE estado != 'borrador')::int`,
      convertidas: sql<number>`COUNT(*) FILTER (WHERE estado = 'convertida')::int`,
    })
    .from(quotes);

  // Top 5 clientes por facturado histórico (CLP, excluye anuladas)
  const topClientes = await db
    .select({
      id: clients.id,
      razonSocial: clients.razonSocial,
      total: sql<string>`COALESCE(SUM(${documents.total}::numeric * ${documents.tipoCambioClp}::numeric), 0)`,
      docs: sql<number>`COUNT(${documents.id})::int`,
    })
    .from(documents)
    .innerJoin(clients, eq(documents.clientId, clients.id))
    .where(sql`${documents.estado} != 'anulada'`)
    .groupBy(clients.id, clients.razonSocial)
    .orderBy(desc(sql`SUM(${documents.total}::numeric * ${documents.tipoCambioClp}::numeric)`))
    .limit(5);

  const conv = convRows[0] ?? { gestionadas: 0, convertidas: 0 };
  const tasa = conv.gestionadas > 0 ? Math.round((conv.convertidas / conv.gestionadas) * 100) : null;

  return {
    mes: mesRows[0],
    pendientes: pendientesRows[0] ?? { monto: "0", cuenta: 0 },
    conversion: { ...conv, tasa },
    topClientes,
  };
}

export default async function DashboardPage() {
  const stats = await getDashboardStats().catch(() => null);

  return (
    <div>
      <PageHeader
        eyebrow="Vista general"
        title={
          <>
            Tu mes de <span className="text-azul">facturación.</span>
          </>
        }
        description="Resumen de lo emitido, lo cobrado y lo que está pendiente."
        actions={
          <>
            <CtaButton href="/documentos/nuevo">Nuevo documento</CtaButton>
            <CtaButton href="/cotizaciones/nuevo" variant="outline" showArrow={false}>
              Nueva cotización
            </CtaButton>
          </>
        }
      />

      <section className="px-6 py-10 sm:px-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Facturado del mes" value={formatMoney(Number(stats?.mes.facturado ?? 0))} hint={`${stats?.mes.cuenta ?? 0} documentos`} />
          <KpiCard label="Cobrado del mes" value={formatMoney(Number(stats?.mes.cobrado ?? 0))} hint="Estado pagada" />
          <KpiCard
            label="Por cobrar"
            value={formatMoney(Number(stats?.pendientes.monto ?? 0))}
            hint={`${stats?.pendientes.cuenta ?? 0} documentos`}
            accent
          />
          <KpiCard
            label="Conversión cot. → doc."
            value={stats?.conversion.tasa !== null && stats?.conversion.tasa !== undefined ? `${stats.conversion.tasa}%` : "—"}
            hint={
              stats
                ? `${stats.conversion.convertidas} de ${stats.conversion.gestionadas} gestionadas`
                : "Sin datos"
            }
          />
        </div>

        {stats && stats.topClientes.length > 0 && (
          <div className="mt-10">
            <Eyebrow>Top clientes por facturación</Eyebrow>
            <ul className="mt-4 divide-y divide-white/6 overflow-hidden rounded-lg border border-white/8">
              {stats.topClientes.map((c, i) => (
                <li key={c.id} className="flex items-center justify-between gap-4 bg-carbon px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-gris">{String(i + 1).padStart(2, "0")}</span>
                    <Link href={`/clientes/${c.id}`} className="text-hueso hover:text-azul">
                      {c.razonSocial}
                    </Link>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-sm text-hueso">{formatMoney(Number(c.total))}</span>
                    <span className="ml-3 font-mono text-[11px] text-gris">{c.docs} doc.</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!stats && (
          <p className="mt-10 rounded-md border border-white/8 bg-carbon px-5 py-4 font-mono text-xs text-gris">
            Conecta la base de datos (DATABASE_URL en .env.local) y corre <span className="text-hueso">pnpm db:push</span> + <span className="text-hueso">pnpm db:seed</span> para ver datos reales.
          </p>
        )}
      </section>
    </div>
  );
}

function KpiCard({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-white/8 bg-carbon p-5">
      {accent && <div className="absolute top-0 right-0 left-0 h-[2px] bg-azul" />}
      <Eyebrow rule={false}>{label}</Eyebrow>
      <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-hueso">{value}</p>
      {hint && <p className="mt-1 font-mono text-[11px] text-gris">{hint}</p>}
    </div>
  );
}
