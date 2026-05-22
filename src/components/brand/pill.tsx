import { cn } from "@/lib/utils";

type PillProps = {
  children: React.ReactNode;
  className?: string;
  /** "dark" = sobre fondo oscuro · "light" = sobre fondo claro */
  tone?: "dark" | "light";
};

/** Etiqueta redondeada estilo "tag". */
export function Pill({ children, className, tone = "dark" }: PillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 font-mono text-[11px] tracking-tight",
        tone === "dark"
          ? "border-white/12 bg-white/[0.04] text-gris"
          : "border-black/12 bg-black/[0.04] text-gris-dark",
        className,
      )}
    >
      {children}
    </span>
  );
}
