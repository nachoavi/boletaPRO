import { asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { clients, services } from "@/lib/db/schema";
import { PageHeader } from "@/components/brand/page-header";
import { CtaButton } from "@/components/brand/cta-button";
import { QuoteForm } from "../quote-form";

export const metadata = { title: "Nueva cotización" };

export default async function NuevaCotizacionPage() {
  const [clientRows, serviceRows] = await Promise.all([
    db
      .select({ id: clients.id, razonSocial: clients.razonSocial, rut: clients.rut })
      .from(clients)
      .where(eq(clients.archivado, false))
      .orderBy(asc(clients.razonSocial)),
    db
      .select({
        id: services.id,
        nombre: services.nombre,
        precioDefault: services.precioDefault,
        monedaDefault: services.monedaDefault,
        afectoIva: services.afectoIva,
      })
      .from(services)
      .where(eq(services.activo, true))
      .orderBy(asc(services.nombre)),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Presupuestos"
        title={
          <>
            Nueva <span className="text-azul">cotización.</span>
          </>
        }
        description="Genera un presupuesto. Luego lo conviertes en factura o boleta con un click."
      />
      <section className="px-6 py-10 sm:px-10">
        {clientRows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/10 bg-carbon px-6 py-12 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Sin clientes</p>
            <p className="mt-3 text-hueso">Crea al menos un cliente antes de cotizar.</p>
            <div className="mt-6 flex justify-center">
              <CtaButton href="/clientes/nuevo">Crear cliente</CtaButton>
            </div>
          </div>
        ) : (
          <QuoteForm clients={clientRows} services={serviceRows} />
        )}
      </section>
    </div>
  );
}
