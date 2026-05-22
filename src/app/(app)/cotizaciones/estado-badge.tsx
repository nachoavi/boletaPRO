import type { EstadoCotizacion } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

const MAP: Record<EstadoCotizacion, { label: string; className: string }> = {
  borrador: { label: "Borrador", className: "border-white/15 bg-white/[0.05] text-gris" },
  enviada: { label: "Enviada", className: "border-azul/30 bg-azul/10 text-azul" },
  aceptada: { label: "Aceptada", className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" },
  rechazada: { label: "Rechazada", className: "border-destructive/40 bg-destructive/10 text-destructive" },
  caducada: { label: "Caducada", className: "border-amber-500/30 bg-amber-500/10 text-amber-300" },
  convertida: { label: "Convertida", className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" },
};

export function QuoteEstadoBadge({ estado }: { estado: EstadoCotizacion }) {
  const cfg = MAP[estado];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em]",
        cfg.className,
      )}
    >
      {cfg.label}
    </span>
  );
}
