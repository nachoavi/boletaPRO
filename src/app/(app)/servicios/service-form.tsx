"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import type { Service } from "@/lib/db/schema";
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
import { createService, updateService, type ServiceFormState } from "./actions";

const initial: ServiceFormState = { ok: false };

export function ServiceForm({ service }: { service?: Service | null }) {
  const action = service
    ? updateService.bind(null, service.id)
    : (createService as (s: ServiceFormState, fd: FormData) => Promise<ServiceFormState>);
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
        <Eyebrow>Servicio</Eyebrow>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">
              Nombre <span className="text-azul">*</span>
            </Label>
            <Input
              name="nombre"
              required
              defaultValue={service?.nombre ?? ""}
              placeholder="Ej. Landing page, App móvil, Hora de desarrollo"
              className="h-11 border-white/14 bg-negro/60 text-hueso"
            />
            {state.errors?.nombre && <p className="text-xs text-destructive">{state.errors.nombre}</p>}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Descripción</Label>
            <Textarea
              name="descripcion"
              rows={2}
              defaultValue={service?.descripcion ?? ""}
              className="border-white/14 bg-negro/60 text-hueso"
            />
          </div>
          <div className="space-y-2">
            <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">
              Precio por defecto <span className="text-azul">*</span>
            </Label>
            <Input
              name="precioDefault"
              type="number"
              step="0.01"
              min={0}
              required
              defaultValue={service?.precioDefault ?? ""}
              className="h-11 border-white/14 bg-negro/60 font-mono text-hueso"
            />
            {state.errors?.precioDefault && <p className="text-xs text-destructive">{state.errors.precioDefault}</p>}
          </div>
          <div className="space-y-2">
            <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Moneda</Label>
            <Select name="monedaDefault" defaultValue={service?.monedaDefault ?? "CLP"}>
              <SelectTrigger className="h-11 border-white/14 bg-negro/60 text-hueso">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CLP">CLP</SelectItem>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="UF">UF</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <label className="flex items-center gap-3 sm:col-span-2">
            <input
              type="checkbox"
              name="afectoIva"
              defaultChecked={service?.afectoIva ?? true}
              className="size-4 rounded border-white/20 bg-negro accent-azul"
            />
            <span className="text-sm text-hueso">Afecto a IVA (19%)</span>
          </label>
          <label className="flex items-center gap-3 sm:col-span-2">
            <input
              type="checkbox"
              name="activo"
              defaultChecked={service?.activo ?? true}
              className="size-4 rounded border-white/20 bg-negro accent-azul"
            />
            <span className="text-sm text-hueso">Activo (aparece al crear documentos)</span>
          </label>
        </div>
      </fieldset>

      <div className="flex justify-end">
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="h-12 rounded-full bg-azul px-6 font-mono text-[12px] font-semibold tracking-[0.13em] text-white uppercase hover:bg-[#1b6cba]"
        >
          {pending ? "Guardando…" : service ? "Guardar cambios" : "Crear servicio"}
        </Button>
      </div>
    </form>
  );
}
