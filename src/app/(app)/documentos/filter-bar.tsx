"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const ESTADOS = [
  { value: "all", label: "Todos los estados" },
  { value: "emitida", label: "Emitida" },
  { value: "pagada", label: "Pagada" },
  { value: "vencida", label: "Vencida" },
  { value: "anulada", label: "Anulada" },
];

const TIPOS = [
  { value: "all", label: "Todos los tipos" },
  { value: "factura", label: "Factura" },
  { value: "boleta", label: "Boleta" },
];

export function FilterBar() {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");

  const estado = params.get("estado") ?? "all";
  const tipo = params.get("tipo") ?? "all";
  const hasFilters = estado !== "all" || tipo !== "all" || (params.get("q") ?? "") !== "";

  function update(patch: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (!v || v === "all") next.delete(k);
      else next.set(k, v);
    }
    startTransition(() => router.replace(`/documentos?${next.toString()}`, { scroll: false }));
  }

  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update({ q });
        }}
        className="relative flex-1"
      >
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gris" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por cliente o RUT…"
          className="h-11 border-white/14 bg-negro/60 pl-9 text-hueso"
        />
      </form>

      <Select value={estado} onValueChange={(v) => update({ estado: v })}>
        <SelectTrigger className="h-11 w-full border-white/14 bg-negro/60 text-hueso sm:w-[190px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ESTADOS.map((e) => (
            <SelectItem key={e.value} value={e.value}>
              {e.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={tipo} onValueChange={(v) => update({ tipo: v })}>
        <SelectTrigger className="h-11 w-full border-white/14 bg-negro/60 text-hueso sm:w-[170px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {TIPOS.map((t) => (
            <SelectItem key={t.value} value={t.value}>
              {t.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setQ("");
            startTransition(() => router.replace("/documentos", { scroll: false }));
          }}
          disabled={pending}
          className="h-11 gap-2 text-gris hover:text-hueso"
        >
          <X className="size-4" /> Limpiar
        </Button>
      )}
    </div>
  );
}
