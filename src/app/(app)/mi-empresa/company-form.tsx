"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import { saveCompany, type CompanyFormState } from "./actions";
import type { CompanySettings } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Eyebrow } from "@/components/brand/eyebrow";

const initialState: CompanyFormState = { ok: false };

export function CompanyForm({ initial }: { initial: CompanySettings | null }) {
  const [state, action, pending] = useActionState(saveCompany, initialState);

  useEffect(() => {
    if (state.message) {
      if (state.ok) toast.success(state.message);
      else toast.error(state.message);
    }
  }, [state]);

  return (
    <form action={action} className="grid max-w-4xl gap-8">
      <Section title="Identificación tributaria">
        <Field label="RUT" name="rut" required defaultValue={initial?.rut ?? ""} error={state.errors?.rut} placeholder="76.123.456-7" />
        <Field label="Razón social" name="razonSocial" required defaultValue={initial?.razonSocial ?? ""} error={state.errors?.razonSocial} />
        <Field label="Nombre fantasía" name="nombreFantasia" defaultValue={initial?.nombreFantasia ?? ""} />
        <Field label="Giro" name="giro" required defaultValue={initial?.giro ?? ""} error={state.errors?.giro} />
      </Section>

      <Section title="Domicilio">
        <Field label="Dirección" name="direccion" required defaultValue={initial?.direccion ?? ""} error={state.errors?.direccion} className="sm:col-span-2" />
        <Field label="Comuna" name="comuna" required defaultValue={initial?.comuna ?? ""} error={state.errors?.comuna} />
        <Field label="Ciudad" name="ciudad" required defaultValue={initial?.ciudad ?? ""} error={state.errors?.ciudad} />
      </Section>

      <Section title="Contacto">
        <Field label="Email" name="email" type="email" required defaultValue={initial?.email ?? ""} error={state.errors?.email} />
        <Field label="Teléfono" name="telefono" defaultValue={initial?.telefono ?? ""} />
        <Field label="Sitio web" name="sitioWeb" type="url" defaultValue={initial?.sitioWeb ?? ""} error={state.errors?.sitioWeb} className="sm:col-span-2" />
      </Section>

      <Section title="Branding del PDF">
        <div className="space-y-2">
          <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">
            Color de marca (HEX)
          </Label>
          <div className="flex items-center gap-3">
            <Input
              name="brandColor"
              defaultValue={initial?.brandColor ?? "#185fa5"}
              className="h-11 max-w-[160px] border-white/14 bg-negro/60 font-mono text-hueso"
            />
            <span
              className="h-11 w-11 rounded border border-white/14"
              style={{ backgroundColor: initial?.brandColor ?? "#185fa5" }}
              aria-hidden
            />
          </div>
          {state.errors?.brandColor && (
            <p className="text-xs text-destructive">{state.errors.brandColor}</p>
          )}
        </div>
      </Section>

      <Section title="Datos para pago y notas al pie">
        <TextareaField label="Datos bancarios" name="datosBancarios" defaultValue={initial?.datosBancarios ?? ""} placeholder="Banco · Cuenta · Titular · RUT · Email" className="sm:col-span-2" />
        <TextareaField label="Nota al pie del documento" name="footerNota" defaultValue={initial?.footerNota ?? ""} className="sm:col-span-2" />
      </Section>

      <div className="flex justify-end">
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="h-12 rounded-full bg-azul px-6 font-mono text-[12px] font-semibold tracking-[0.13em] text-white uppercase hover:bg-[#1b6cba]"
        >
          {pending ? "Guardando…" : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-lg border border-white/8 bg-carbon p-6">
      <Eyebrow>{title}</Eyebrow>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

type FieldProps = {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  error?: string;
  className?: string;
};

function Field({ label, name, type = "text", required, defaultValue, placeholder, error, className }: FieldProps) {
  return (
    <div className={`space-y-2 ${className ?? ""}`}>
      <Label htmlFor={name} className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">
        {label} {required && <span className="text-azul">*</span>}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="h-11 border-white/14 bg-negro/60 text-hueso placeholder:text-gris/60"
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function TextareaField({ label, name, defaultValue, placeholder, className }: Omit<FieldProps, "type" | "required" | "error">) {
  return (
    <div className={`space-y-2 ${className ?? ""}`}>
      <Label htmlFor={name} className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">
        {label}
      </Label>
      <Textarea
        id={name}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        rows={3}
        className="border-white/14 bg-negro/60 text-hueso placeholder:text-gris/60"
      />
    </div>
  );
}
