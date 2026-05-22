import { auth } from "@/lib/auth";

/**
 * Defensa en profundidad: las Server Actions son endpoints POST públicos.
 * El middleware (proxy.ts) ya las cubre, pero NO debe ser la única barrera —
 * un cambio de matcher o un bug dejaría las mutaciones expuestas.
 * Llama a esto al inicio de cada action que lea/escriba datos.
 */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("No autorizado.");
  }
  return session.user;
}
