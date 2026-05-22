"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/lib/db";
import { monedaEnum, services } from "@/lib/db/schema";
import { requireUser } from "@/lib/require-auth";

const schema = z.object({
  nombre: z.string().min(2, "Requerido"),
  descripcion: z.string().optional().nullable(),
  precioDefault: z.coerce.number().nonnegative("Debe ser ≥ 0"),
  monedaDefault: z.enum(monedaEnum.enumValues),
  afectoIva: z.coerce.boolean(),
  activo: z.coerce.boolean(),
});

export type ServiceFormState = {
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
    nombre: String(formData.get("nombre") ?? ""),
    descripcion: emptyToNull(formData.get("descripcion")),
    precioDefault: formData.get("precioDefault"),
    monedaDefault: String(formData.get("monedaDefault") ?? "CLP"),
    afectoIva: formData.get("afectoIva") === "on",
    activo: formData.get("activo") === "on",
  };
}

export async function createService(
  _prev: ServiceFormState,
  formData: FormData,
): Promise<ServiceFormState> {
  await requireUser();
  const parsed = schema.safeParse(parseForm(formData));
  if (!parsed.success) {
    const errors: ServiceFormState["errors"] = {};
    for (const issue of parsed.error.issues) {
      errors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { ok: false, message: "Revisa los campos.", errors };
  }
  await db.insert(services).values({
    ...parsed.data,
    precioDefault: String(parsed.data.precioDefault),
  });
  revalidatePath("/servicios");
  redirect("/servicios");
}

export async function updateService(
  id: number,
  _prev: ServiceFormState,
  formData: FormData,
): Promise<ServiceFormState> {
  await requireUser();
  const parsed = schema.safeParse(parseForm(formData));
  if (!parsed.success) {
    const errors: ServiceFormState["errors"] = {};
    for (const issue of parsed.error.issues) {
      errors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { ok: false, message: "Revisa los campos.", errors };
  }
  await db
    .update(services)
    .set({ ...parsed.data, precioDefault: String(parsed.data.precioDefault) })
    .where(eq(services.id, id));
  revalidatePath("/servicios");
  return { ok: true, message: "Servicio actualizado." };
}

export async function deleteService(id: number) {
  await requireUser();
  await db.delete(services).where(eq(services.id, id));
  revalidatePath("/servicios");
}
