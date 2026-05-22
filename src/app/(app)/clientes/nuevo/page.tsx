import { PageHeader } from "@/components/brand/page-header";
import { ClientForm } from "../client-form";

export const metadata = { title: "Nuevo cliente" };

export default function NuevoClientePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Cartera"
        title={
          <>
            Nuevo <span className="text-azul">cliente.</span>
          </>
        }
        description="Datos tributarios y de contacto del cliente."
      />
      <section className="px-6 py-10 sm:px-10">
        <ClientForm />
      </section>
    </div>
  );
}
