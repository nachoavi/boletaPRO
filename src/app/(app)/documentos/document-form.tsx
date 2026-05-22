"use client";

import { useMemo, useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import type { Client, Service } from "@/lib/db/schema";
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
import { computeTotals } from "@/lib/totals";
import { formatMoney } from "@/lib/format";
import { createDocument } from "./actions";

type Item = {
  key: string;
  descripcion: string;
  cantidad: number;
  precioUnit: number;
  afectoIva: boolean;
};

type Props = {
  clients: Pick<Client, "id" | "razonSocial" | "rut">[];
  services: Pick<Service, "id" | "nombre" | "precioDefault" | "monedaDefault" | "afectoIva">[];
};

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function emptyItem(): Item {
  return { key: uid(), descripcion: "", cantidad: 1, precioUnit: 0, afectoIva: true };
}

const today = new Date().toISOString().slice(0, 10);
const in30Days = (() => {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
})();

export function DocumentForm({ clients, services }: Props) {
  const [tipo, setTipo] = useState<"factura" | "boleta">("factura");
  const [afecto, setAfecto] = useState(true);
  const [moneda, setMoneda] = useState<"CLP" | "USD" | "UF">("CLP");
  const [clientId, setClientId] = useState<string>("");
  const [fechaEmision, setFechaEmision] = useState(today);
  const [fechaVencimiento, setFechaVencimiento] = useState(in30Days);
  const [notas, setNotas] = useState("");
  const [items, setItems] = useState<Item[]>([emptyItem()]);
  const [pending, startTransition] = useTransition();

  const totals = useMemo(() => computeTotals(items), [items]);

  function addItem() {
    setItems((prev) => [...prev, emptyItem()]);
  }
  function removeItem(key: string) {
    setItems((prev) => (prev.length === 1 ? prev : prev.filter((it) => it.key !== key)));
  }
  function patchItem(key: string, patch: Partial<Item>) {
    setItems((prev) => prev.map((it) => (it.key === key ? { ...it, ...patch } : it)));
  }
  function addServiceAsItem(serviceId: string) {
    const s = services.find((x) => String(x.id) === serviceId);
    if (!s) return;
    setItems((prev) => [
      ...prev.filter((it) => it.descripcion || it.precioUnit > 0),
      {
        key: uid(),
        descripcion: s.nombre,
        cantidad: 1,
        precioUnit: Number(s.precioDefault),
        afectoIva: s.afectoIva,
      },
    ]);
  }

  function onSubmit(formData: FormData) {
    formData.set("clientId", clientId);
    formData.set("tipo", tipo);
    formData.set("afecto", String(tipo === "boleta" ? true : afecto));
    formData.set("moneda", moneda);
    formData.set("fechaEmision", fechaEmision);
    formData.set("fechaVencimiento", fechaVencimiento);
    formData.set("notas", notas);
    formData.set(
      "items",
      JSON.stringify(
        items.map((it) => ({
          descripcion: it.descripcion,
          cantidad: it.cantidad,
          precioUnit: it.precioUnit,
          afectoIva: tipo === "factura" && !afecto ? false : it.afectoIva,
        })),
      ),
    );

    if (!clientId) {
      toast.error("Selecciona un cliente.");
      return;
    }
    if (items.some((it) => !it.descripcion.trim())) {
      toast.error("Cada ítem necesita descripción.");
      return;
    }

    startTransition(async () => {
      const result = await createDocument(formData);
      if (result && !result.ok) toast.error(result.message);
    });
  }

  return (
    <form action={onSubmit} className="grid max-w-5xl gap-8">
      <fieldset className="rounded-lg border border-white/8 bg-carbon p-6">
        <Eyebrow>Tipo de documento</Eyebrow>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Tipo</Label>
            <Select value={tipo} onValueChange={(v) => setTipo(v as typeof tipo)}>
              <SelectTrigger className="h-11 border-white/14 bg-negro/60 text-hueso">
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
              <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Régimen</Label>
              <Select value={afecto ? "afecta" : "exenta"} onValueChange={(v) => setAfecto(v === "afecta")}>
                <SelectTrigger className="h-11 border-white/14 bg-negro/60 text-hueso">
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
            <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Moneda</Label>
            <Select value={moneda} onValueChange={(v) => setMoneda(v as typeof moneda)}>
              <SelectTrigger className="h-11 border-white/14 bg-negro/60 text-hueso">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CLP">CLP</SelectItem>
                <SelectItem value="USD">USD (tipo cambio del día)</SelectItem>
                <SelectItem value="UF">UF (valor del día)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Cliente</Label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger className="h-11 border-white/14 bg-negro/60 text-hueso">
                <SelectValue placeholder="Selecciona…" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.razonSocial} — {c.rut}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </fieldset>

      <fieldset className="rounded-lg border border-white/8 bg-carbon p-6">
        <Eyebrow>Fechas</Eyebrow>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Emisión</Label>
            <Input
              type="date"
              value={fechaEmision}
              onChange={(e) => setFechaEmision(e.target.value)}
              className="h-11 border-white/14 bg-negro/60 font-mono text-hueso"
            />
          </div>
          <div className="space-y-2">
            <Label className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">Vencimiento</Label>
            <Input
              type="date"
              value={fechaVencimiento}
              onChange={(e) => setFechaVencimiento(e.target.value)}
              className="h-11 border-white/14 bg-negro/60 font-mono text-hueso"
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="rounded-lg border border-white/8 bg-carbon p-6">
        <div className="flex items-center justify-between gap-3">
          <Eyebrow>Ítems</Eyebrow>
          {services.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gris">Agregar desde catálogo:</span>
              <Select onValueChange={addServiceAsItem}>
                <SelectTrigger className="h-9 w-[260px] border-white/14 bg-negro/60 text-xs text-hueso">
                  <SelectValue placeholder="Elige un servicio…" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {s.nombre} — {formatMoney(s.precioDefault, s.monedaDefault)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="mt-5 space-y-3">
          {items.map((item) => {
            const ivaOff = tipo === "factura" && !afecto;
            return (
              <div
                key={item.key}
                className="grid gap-2 rounded-md border border-white/8 bg-negro/40 p-3 sm:grid-cols-[1fr_90px_140px_110px_40px]"
              >
                <Input
                  placeholder="Descripción"
                  value={item.descripcion}
                  onChange={(e) => patchItem(item.key, { descripcion: e.target.value })}
                  className="h-10 border-white/14 bg-negro/60 text-hueso"
                />
                <Input
                  type="number"
                  step="0.01"
                  min={0}
                  placeholder="Cant."
                  value={item.cantidad}
                  onChange={(e) => patchItem(item.key, { cantidad: Number(e.target.value) || 0 })}
                  className="h-10 border-white/14 bg-negro/60 font-mono text-hueso"
                />
                <Input
                  type="number"
                  step="0.01"
                  min={0}
                  placeholder="Precio"
                  value={item.precioUnit}
                  onChange={(e) => patchItem(item.key, { precioUnit: Number(e.target.value) || 0 })}
                  className="h-10 border-white/14 bg-negro/60 font-mono text-hueso"
                />
                <label className="flex h-10 items-center gap-2 text-xs text-gris">
                  <input
                    type="checkbox"
                    disabled={ivaOff}
                    checked={ivaOff ? false : item.afectoIva}
                    onChange={(e) => patchItem(item.key, { afectoIva: e.target.checked })}
                    className="size-4 rounded border-white/20 bg-negro accent-azul disabled:opacity-30"
                  />
                  IVA
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(item.key)}
                  className="h-10 text-gris hover:text-destructive"
                  aria-label="Eliminar ítem"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            );
          })}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={addItem}
          className="mt-4 gap-2 text-gris hover:text-hueso"
        >
          <Plus className="size-4" />
          Agregar línea
        </Button>
      </fieldset>

      <fieldset className="rounded-lg border border-white/8 bg-carbon p-6">
        <Eyebrow>Notas para el cliente</Eyebrow>
        <Textarea
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          rows={3}
          placeholder="Plazos, datos de pago, glosa adicional…"
          className="mt-5 border-white/14 bg-negro/60 text-hueso"
        />
      </fieldset>

      <div className="flex flex-col gap-4 rounded-lg border border-white/8 bg-carbon p-6 sm:flex-row sm:items-end sm:justify-between">
        <dl className="grid gap-1 font-mono text-sm">
          <div className="flex justify-between gap-8">
            <dt className="text-gris">Subtotal</dt>
            <dd className="text-hueso">{formatMoney(totals.subtotal, moneda)}</dd>
          </div>
          <div className="flex justify-between gap-8">
            <dt className="text-gris">IVA (19%)</dt>
            <dd className="text-hueso">{formatMoney(totals.iva, moneda)}</dd>
          </div>
          <div className="mt-1 flex justify-between gap-8 border-t border-white/10 pt-2 text-base">
            <dt className="text-gris">Total</dt>
            <dd className="font-bold text-azul">{formatMoney(totals.total, moneda)}</dd>
          </div>
        </dl>
        <Button
          type="submit"
          size="lg"
          disabled={pending}
          className="h-12 rounded-full bg-azul px-6 font-mono text-[12px] font-semibold tracking-[0.13em] text-white uppercase hover:bg-[#1b6cba]"
        >
          {pending ? "Emitiendo…" : "Emitir documento"}
        </Button>
      </div>
    </form>
  );
}
