"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/lib/db";
import { companySettings } from "@/lib/db/schema";
import { isValidRut, formatRut } from "@/lib/rut";
import { requireUser } from "@/lib/require-auth";

const schema = z.object({
  rut: z.string().refine(isValidRut, "RUT inválido"),
  razonSocial: z.string().min(2, "Requerido"),
  nombreFantasia: z.string().optional().nullable(),
  giro: z.string().min(2, "Requerido"),
  direccion: z.string().min(2, "Requerido"),
  comuna: z.string().min(2, "Requerido"),
  ciudad: z.string().min(2, "Requerido"),
  telefono: z.string().optional().nullable(),
  email: z.string().email("Email inválido"),
  sitioWeb: z.string().url().optional().or(z.literal("")).nullable(),
  brandColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Color HEX inválido")
    .default("#185fa5"),
  footerNota: z.string().optional().nullable(),
  datosBancarios: z.string().optional().nullable(),
});

export type CompanyFormState = {
  ok: boolean;
  message?: string;
  errors?: Partial<Record<keyof z.infer<typeof schema>, string>>;
};

export async function saveCompany(
  _prev: CompanyFormState,
  formData: FormData,
): Promise<CompanyFormState> {
  await requireUser();
  const data = Object.fromEntries(formData) as Record<string, string>;
  const parsed = schema.safeParse(data);

  if (!parsed.success) {
    const errors: CompanyFormState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof z.infer<typeof schema>;
      errors[key] = issue.message;
    }
    return { ok: false, message: "Revisa los campos.", errors };
  }

  const values = {
    ...parsed.data,
    rut: formatRut(parsed.data.rut),
    nombreFantasia: parsed.data.nombreFantasia || null,
    telefono: parsed.data.telefono || null,
    sitioWeb: parsed.data.sitioWeb || null,
    footerNota: parsed.data.footerNota || null,
    datosBancarios: parsed.data.datosBancarios || null,
    updatedAt: new Date(),
  };

  await db
    .insert(companySettings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({
      target: companySettings.id,
      set: values,
    });

  revalidatePath("/mi-empresa");
  return { ok: true, message: "Datos guardados." };
}
