"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eyebrow } from "@/components/brand/eyebrow";
import { convertQuote } from "./actions";

const today = new Date().toISOString().slice(0, 10);
const in30 = (() => {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
})();

export function ConvertForm({ quoteId }: { quoteId: number }) {
  const [tipo, setTipo] = useState<"factura" | "boleta">("factura");
  const [afecto, setAfecto] = useState(true);
  const [pending, startTransition] = useTransition();

  function onSubmit(formData: FormData) {
    formData.set("tipo", tipo);
    formData.set("afecto", String(tipo === "boleta" ? true : afecto));
    startTransition(async () => {
      try {
        await convertQuote(quoteId, formData);
      } catch (e) {
        // redirect() lanza un error de control de Next; sólo mostramos errores reales
        if (e instanceof Error && !e.message.includes("NEXT_REDIRECT")) {
          toast.error(e.message);
        }
      }
    });
  }

  return (
    <form action={onSubmit} className="grid gap-4 rounded-lg border border-azul/25 bg-azul/[0.04] p-6">
      <Eyebrow>Convertir en documento</Eyebrow>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <Label className="font-mono text-[10px] uppercase tracking-[0.18em] text-gris">Tipo</Label>
          <Select value={tipo} onValueChange={(v) => setTipo(v as typeof tipo)}>
            <SelectTrigger className="h-10 border-white/14 bg-negro/60 text-hueso">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="factura">Factura electrónica</SelectItem>
              <SelectItem value="boleta">Boleta</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {tipo === "factura" && (
          <div className="space-y-2">
            <Label className="font-mono text-[10px] uppercase tracking-[0.18em] text-gris">Régimen</Label>
            <Select value={afecto ? "afecta" : "exenta"} onValueChange={(v) => setAfecto(v === "afecta")}>
              <SelectTrigger className="h-10 border-white/14 bg-negro/60 text-hueso">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="afecta">Afecta (IVA 19%)</SelectItem>
                <SelectItem value="exenta">Exenta</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="space-y-2">
          <Label className="font-mono text-[10px] uppercase tracking-[0.18em] text-gris">Emisión</Label>
          <Input
            name="fechaEmision"
            type="date"
            defaultValue={today}
            className="h-10 border-white/14 bg-negro/60 font-mono text-hueso"
          />
        </div>
        <div className="space-y-2">
          <Label className="font-mono text-[10px] uppercase tracking-[0.18em] text-gris">Vencimiento</Label>
          <Input
            name="fechaVencimiento"
            type="date"
            defaultValue={in30}
            className="h-10 border-white/14 bg-negro/60 font-mono text-hueso"
          />
        </div>
      </div>
      <Button
        type="submit"
        disabled={pending}
        className="self-start rounded-full bg-azul px-6 font-mono text-[12px] font-semibold tracking-[0.13em] text-white uppercase hover:bg-[#1b6cba]"
      >
        {pending ? "Convirtiendo…" : "Emitir documento desde esta cotización"}
      </Button>
    </form>
  );
}
