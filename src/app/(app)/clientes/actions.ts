"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/lib/db";
import { clients, tipoClienteEnum } from "@/lib/db/schema";
import { formatRut, isValidRut } from "@/lib/rut";
import { requireUser } from "@/lib/require-auth";

const schema = z.object({
  tipo: z.enum(tipoClienteEnum.enumValues),
  rut: z.string().refine(isValidRut, "RUT inválido"),
  razonSocial: z.string().min(2, "Requerido"),
  giro: z.string().optional().nullable(),
  direccion: z.string().optional().nullable(),
  comuna: z.string().optional().nullable(),
  ciudad: z.string().optional().nullable(),
  contactoNombre: z.string().optional().nullable(),
  contactoEmail: z.string().email().optional().or(z.literal("")).nullable(),
  contactoTelefono: z.string().optional().nullable(),
  notas: z.string().optional().nullable(),
});

export type ClientFormState = {
  ok: boolean;
  message?: string;
  errors?: Partial<Record<keyof z.infer<typeof schema>, string>>;
};

function emptyToNull(v: FormDataEntryValue | null) {
  if (typeof v !== "string") return null;
  const s = v.trim();
  return s.length ? s : null;
}

function parseForm(formData: FormData) {
  return {
    tipo: String(formData.get("tipo") ?? "empresa"),
    rut: String(formData.get("rut") ?? ""),
    razonSocial: String(formData.get("razonSocial") ?? ""),
    giro: emptyToNull(formData.get("giro")),
    direccion: emptyToNull(formData.get("direccion")),
    comuna: emptyToNull(formData.get("comuna")),
    ciudad: emptyToNull(formData.get("ciudad")),
    contactoNombre: emptyToNull(formData.get("contactoNombre")),
    contactoEmail: emptyToNull(formData.get("contactoEmail")),
    contactoTelefono: emptyToNull(formData.get("contactoTelefono")),
    notas: emptyToNull(formData.get("notas")),
  };
}

export async function createClient(
  _prev: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  await requireUser();
  const parsed = schema.safeParse(parseForm(formData));
  if (!parsed.success) {
    const errors: ClientFormState["errors"] = {};
    for (const issue of parsed.error.issues) {
      errors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { ok: false, message: "Revisa los campos.", errors };
  }

  const rutNormalizado = formatRut(parsed.data.rut);
  const existing = await db.select({ id: clients.id }).from(clients).where(eq(clients.rut, rutNormalizado)).limit(1);
  if (existing.length > 0) {
    return { ok: false, message: "Ya existe un cliente con ese RUT.", errors: { rut: "RUT duplicado" } };
  }

  await db.insert(clients).values({ ...parsed.data, rut: rutNormalizado });
  revalidatePath("/clientes");
  redirect("/clientes");
}

export async function updateClient(
  id: number,
  _prev: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  await requireUser();
  const parsed = schema.safeParse(parseForm(formData));
  if (!parsed.success) {
    const errors: ClientFormState["errors"] = {};
    for (const issue of parsed.error.issues) {
      errors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { ok: false, message: "Revisa los campos.", errors };
  }

  await db
    .update(clients)
    .set({ ...parsed.data, rut: formatRut(parsed.data.rut), updatedAt: new Date() })
    .where(eq(clients.id, id));

  revalidatePath("/clientes");
  revalidatePath(`/clientes/${id}`);
  return { ok: true, message: "Cliente actualizado." };
}

export async function archiveClient(id: number) {
  await requireUser();
  await db.update(clients).set({ archivado: true }).where(eq(clients.id, id));
  revalidatePath("/clientes");
}
