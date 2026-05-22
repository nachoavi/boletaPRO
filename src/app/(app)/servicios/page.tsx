import Link from "next/link";
import { desc } from "drizzle-orm";
import { Plus } from "lucide-react";

import { db } from "@/lib/db";
import { services } from "@/lib/db/schema";
import { PageHeader } from "@/components/brand/page-header";
import { Pill } from "@/components/brand/pill";
import { CtaButton } from "@/components/brand/cta-button";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata = { title: "Servicios" };

export default async function ServiciosPage() {
  const rows = await db.select().from(services).orderBy(desc(services.createdAt));

  return (
    <div>
      <PageHeader
        eyebrow="Catálogo"
        title={
          <>
            Servicios <span className="text-azul">reutilizables.</span>
          </>
        }
        description="Plantillas para agregar ítems rápido en boletas, facturas y cotizaciones."
        actions={
          <CtaButton href="/servicios/nuevo" showArrow={false}>
            <Plus className="size-4" /> Nuevo servicio
          </CtaButton>
        }
      />

      <section className="px-6 py-10 sm:px-10">
        {rows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/10 bg-carbon px-6 py-16 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Sin servicios</p>
            <p className="mt-3 text-hueso">Crea tu primer servicio para autocompletar líneas al emitir documentos.</p>
            <div className="mt-6 flex justify-center">
              <CtaButton href="/servicios/nuevo">Crear servicio</CtaButton>
            </div>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((s) => (
              <li
                key={s.id}
                className={cn(
                  "rounded-lg border border-white/8 bg-carbon p-5 transition-colors hover:border-white/15",
                  !s.activo && "opacity-60",
                )}
              >
                <Link href={`/servicios/${s.id}`} className="block">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-hueso">{s.nombre}</h3>
                    <Pill>{s.monedaDefault}</Pill>
                  </div>
                  {s.descripcion && <p className="mt-2 text-sm text-gris">{s.descripcion}</p>}
                  <p className="mt-4 font-mono text-lg font-bold text-hueso">
                    {formatMoney(s.precioDefault, s.monedaDefault)}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-gris">
                    {s.afectoIva ? "Afecto a IVA" : "Exento"}
                    {!s.activo && " · Inactivo"}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
