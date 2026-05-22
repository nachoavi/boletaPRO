import { PageHeader } from "@/components/brand/page-header";
import { ServiceForm } from "../service-form";

export const metadata = { title: "Nuevo servicio" };

export default function NuevoServicioPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Catálogo"
        title={
          <>
            Nuevo <span className="text-azul">servicio.</span>
          </>
        }
        description="Plantilla reutilizable que aparece al crear documentos."
      />
      <section className="px-6 py-10 sm:px-10">
        <ServiceForm />
      </section>
    </div>
  );
}
