import { db } from "@/lib/db";
import { companySettings } from "@/lib/db/schema";
import { PageHeader } from "@/components/brand/page-header";
import { CompanyForm } from "./company-form";

export const metadata = { title: "Mi empresa" };

export default async function MiEmpresaPage() {
  const [data] = await db.select().from(companySettings).limit(1);

  return (
    <div>
      <PageHeader
        eyebrow="Configuración"
        title={
          <>
            Datos de <span className="text-azul">Q84 Studio SPA.</span>
          </>
        }
        description="Estos datos aparecen en cada boleta y factura que generas."
      />
      <section className="px-6 py-10 sm:px-10">
        <CompanyForm initial={data ?? null} />
      </section>
    </div>
  );
}
