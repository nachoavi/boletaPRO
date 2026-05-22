import { and, lt, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { documents } from "@/lib/db/schema";

export const runtime = "nodejs";

/**
 * Cron diario: marca como `vencida` toda factura/boleta `emitida`
 * cuya fecha de vencimiento ya pasó. Se programa en vercel.json.
 */
export async function GET(request: Request) {
  // Vercel Cron envía Authorization: Bearer <CRON_SECRET>.
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    // Fail-closed: en producción NUNCA dejamos el endpoint abierto.
    if (process.env.NODE_ENV === "production") {
      return new Response("CRON_SECRET no configurado", { status: 503 });
    }
    // En desarrollo se permite invocar sin secreto para pruebas locales.
  } else {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return new Response("Unauthorized", { status: 401 });
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  const updated = await db
    .update(documents)
    .set({ estado: "vencida", updatedAt: new Date() })
    .where(
      and(
        sql`${documents.estado} = 'emitida'`,
        sql`${documents.fechaVencimiento} IS NOT NULL`,
        lt(documents.fechaVencimiento, today),
      ),
    )
    .returning({ id: documents.id });

  return Response.json({
    ok: true,
    fecha: today,
    marcadas: updated.length,
    ids: updated.map((d) => d.id),
  });
}
