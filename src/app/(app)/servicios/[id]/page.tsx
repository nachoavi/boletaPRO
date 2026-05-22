import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import { services } from "@/lib/db/schema";
import { PageHeader } from "@/components/brand/page-header";
import { ServiceForm } from "../service-form";

export const metadata = { title: "Editar servicio" };

export default async function EditarServicioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isFinite(numeric)) notFound();

  const [service] = await db.select().from(services).where(eq(services.id, numeric)).limit(1);
  if (!service) notFound();

  return (
    <div>
      <PageHeader
        eyebrow="Catálogo"
        title={
          <>
            Editar <span className="text-azul">{service.nombre}.</span>
          </>
        }
      />
      <section className="px-6 py-10 sm:px-10">
        <ServiceForm service={service} />
      </section>
    </div>
  );
}
