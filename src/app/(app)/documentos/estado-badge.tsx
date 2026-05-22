import type { EstadoDocumento } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

const MAP: Record<EstadoDocumento, { label: string; className: string }> = {
  borrador: { label: "Borrador", className: "border-white/15 bg-white/[0.05] text-gris" },
  emitida: { label: "Emitida", className: "border-azul/30 bg-azul/10 text-azul" },
  pagada: { label: "Pagada", className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" },
  vencida: { label: "Vencida", className: "border-destructive/40 bg-destructive/10 text-destructive" },
  anulada: { label: "Anulada", className: "border-white/15 bg-white/[0.05] text-gris line-through" },
};

export function EstadoBadge({ estado }: { estado: EstadoDocumento }) {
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
