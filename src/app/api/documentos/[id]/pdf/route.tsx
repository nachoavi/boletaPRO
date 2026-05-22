import { eq } from "drizzle-orm";
import { renderToBuffer } from "@react-pdf/renderer";

import { db } from "@/lib/db";
import {
  clients,
  companySettings,
  documentItems,
  documents,
} from "@/lib/db/schema";
import { DocumentPdf } from "@/components/pdf/document-pdf";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const numeric = Number(id);
  if (!Number.isFinite(numeric)) {
    return new Response("ID inválido", { status: 400 });
  }

  const [row] = await db
    .select({ doc: documents, client: clients })
    .from(documents)
    .leftJoin(clients, eq(documents.clientId, clients.id))
    .where(eq(documents.id, numeric))
    .limit(1);

  if (!row || !row.client) {
    return new Response("No encontrado", { status: 404 });
  }

  const [company] = await db.select().from(companySettings).limit(1);
  if (!company) {
    return new Response("Falta configurar Mi Empresa", { status: 400 });
  }

  const items = await db
    .select()
    .from(documentItems)
    .where(eq(documentItems.documentId, row.doc.id));

  const buffer = await renderToBuffer(
    <DocumentPdf
      company={company}
      client={row.client}
      doc={row.doc}
      items={items}
    />,
  );

  const tipo =
    row.doc.tipo === "factura"
      ? row.doc.afecto
        ? "factura"
        : "factura-exenta"
      : "boleta";
  const filename = `${tipo}-${String(row.doc.folio).padStart(6, "0")}.pdf`;

  return new Response(buffer as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
