import type { Moneda } from "@/lib/db/schema";

type IndicadorResp = {
  serie?: Array<{ fecha: string; valor: number }>;
  valor?: number;
};

/**
 * Obtiene el valor del día de una moneda no-CLP en pesos chilenos
 * usando la API gratuita de mindicador.cl
 *
 * - USD → dólar observado del día
 * - UF  → valor UF del día
 *
 * Retorna 1 para CLP (identidad).
 */
export async function getTipoCambioClp(moneda: Moneda): Promise<number> {
  if (moneda === "CLP") return 1;

  const slug = moneda === "USD" ? "dolar" : "uf";
  const res = await fetch(`https://mindicador.cl/api/${slug}`, {
    next: { revalidate: 60 * 60 * 6 }, // 6h
  });

  if (!res.ok) {
    throw new Error(`No se pudo obtener el valor de ${moneda} desde mindicador.cl`);
  }

  const data = (await res.json()) as IndicadorResp;
  const valor = data.serie?.[0]?.valor ?? data.valor;
  if (typeof valor !== "number") {
    throw new Error(`Respuesta inválida desde mindicador.cl para ${moneda}`);
  }
  return valor;
}
