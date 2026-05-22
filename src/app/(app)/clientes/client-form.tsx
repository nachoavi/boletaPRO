"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import type { Client } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eyebrow } from "@/components/brand/eyebrow";
import { createClient, updateClient, type ClientFormState } from "./actions";

const initial: ClientFormState = { ok: false };

export function ClientForm({ client }: { client?: Client | null }) {
  const action = client
    ? updateClient.bind(null, client.id)
    : (createClient as (s: ClientFormState, fd: FormData) => Promise<ClientFormState>);

  const [state, formAction, pending] = useActionState(action, initial);

  useEffect(() => {
    if (state.message) {
      if (state.ok) toast.success(state.message);
      else toast.error(state.message);
    }
  }, [state]);

  return (
    <form action={formAction} className="grid max-w-3xl gap-8">
      <fieldset className="rounded-lg border border-white/8 bg-carbon p-6">
        <Eyebrow>Identificación</Eyebrow>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Tipo</Label>
            <Select name="tipo" defaultValue={client?.tipo ?? "empresa"}>
              <SelectTrigger className="h-11 border-white/14 bg-negro/60 text-hueso">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="empresa">Empresa</SelectItem>
                <SelectItem value="persona">Persona natural</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Field label="RUT" name="rut" required defaultValue={client?.rut ?? ""} error={state.errors?.rut} placeholder="76.123.456-7" />
          <Field label="Razón social / Nombre" name="razonSocial" required defaultValue={client?.razonSocial ?? ""} error={state.errors?.razonSocial} className="sm:col-span-2" />
          <Field label="Giro" name="giro" defaultValue={client?.giro ?? ""} className="sm:col-span-2" />
        </div>
      </fieldset>

      <fieldset className="rounded-lg border border-white/8 bg-carbon p-6">
        <Eyebrow>Domicilio</Eyebrow>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Dirección" name="direccion" defaultValue={client?.direccion ?? ""} className="sm:col-span-2" />
          <Field label="Comuna" name="comuna" defaultValue={client?.comuna ?? ""} />
          <Field label="Ciudad" name="ciudad" defaultValue={client?.ciudad ?? ""} />
        </div>
      </fieldset>

      <fieldset className="rounded-lg border border-white/8 bg-carbon p-6">
        <Eyebrow>Contacto</Eyebrow>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Nombre" name="contactoNombre" defaultValue={client?.contactoNombre ?? ""} />
          <Field label="Email" type="email" name="contactoEmail" defaultValue={client?.contactoEmail ?? ""} error={state.errors?.contactoEmail} />
          <Field label="Teléfono" name="contactoTelefono" defaultValue={client?.contactoTelefono ?? ""} />
        </div>
      </fieldset>

      <fieldset className="rounded-lg border border-white/8 bg-carbon p-6">
        <Eyebrow>Notas internas</Eyebrow>
        <div className="mt-5">
          <Textarea
            name="notas"
            rows={3}
            defaultValue={client?.notas ?? ""}
            className="border-white/14 bg-negro/60 text-hueso"
          />
        </div>
      </fieldset>

      <div className="flex justify-end gap-3">
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="h-12 rounded-full bg-azul px-6 font-mono text-[12px] font-semibold tracking-[0.13em] text-white uppercase hover:bg-[#1b6cba]"
        >
          {pending ? "Guardando…" : client ? "Guardar cambios" : "Crear cliente"}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
  placeholder,
  error,
  className,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  error?: string;
  className?: string;
}) {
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
