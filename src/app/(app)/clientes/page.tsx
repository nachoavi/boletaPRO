import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Plus, Pencil } from "lucide-react";

import { db } from "@/lib/db";
import { clients } from "@/lib/db/schema";
import { PageHeader } from "@/components/brand/page-header";
import { CtaButton } from "@/components/brand/cta-button";
import { Pill } from "@/components/brand/pill";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Clientes" };

export default async function ClientesPage() {
  const rows = await db
    .select()
    .from(clients)
    .where(eq(clients.archivado, false))
    .orderBy(desc(clients.createdAt));

  return (
    <div>
      <PageHeader
        eyebrow="Cartera"
        title={
          <>
            Tus <span className="text-azul">clientes.</span>
          </>
        }
        description={`${rows.length} cliente${rows.length === 1 ? "" : "s"} activo${rows.length === 1 ? "" : "s"}.`}
        actions={
          <CtaButton href="/clientes/nuevo" showArrow={false}>
            <Plus className="size-4" /> Nuevo cliente
          </CtaButton>
        }
      />

      <section className="px-6 py-10 sm:px-10">
        {rows.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-hidden rounded-lg border border-white/8">
            <table className="min-w-full divide-y divide-white/8 text-sm">
              <thead className="bg-carbon">
                <tr>
                  <Th>RUT</Th>
                  <Th>Razón social</Th>
                  <Th>Tipo</Th>
                  <Th>Contacto</Th>
                  <Th className="text-right">Acciones</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6 bg-negro">
                {rows.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02]">
                    <Td className="font-mono text-xs text-gris">{c.rut}</Td>
                    <Td className="font-medium text-hueso">{c.razonSocial}</Td>
                    <Td>
                      <Pill>{c.tipo === "empresa" ? "Empresa" : "Persona"}</Pill>
                    </Td>
                    <Td className="text-gris">
                      {c.contactoEmail ?? c.contactoNombre ?? "—"}
                    </Td>
                    <Td className="text-right">
                      <Button asChild size="sm" variant="ghost" className="text-gris hover:text-hueso">
                        <Link href={`/clientes/${c.id}`}>
                          <Pencil className="size-3.5" />
                          Editar
                        </Link>
                      </Button>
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

function EmptyState() {
  return (
    <div className="rounded-lg border border-dashed border-white/10 bg-carbon px-6 py-16 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Aún sin clientes</p>
      <p className="mt-3 text-hueso">Crea tu primer cliente para empezar a emitir documentos.</p>
      <div className="mt-6 flex justify-center">
        <CtaButton href="/clientes/nuevo">Crear cliente</CtaButton>
      </div>
    </div>
  );
}
