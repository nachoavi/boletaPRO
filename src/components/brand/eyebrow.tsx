import { cn } from "@/lib/utils";

type EyebrowProps = {
  children: React.ReactNode;
  className?: string;
  /** Muestra la regla azul a la izquierda */
  rule?: boolean;
};

/** Etiqueta monospace en mayúsculas, con regla azul opcional. */
export function Eyebrow({ children, className, rule = true }: EyebrowProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {rule && <span className="h-0.5 w-7 shrink-0 rounded-full bg-azul" />}
      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-azul">
        {children}
      </span>
    </div>
  );
}
