import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Q84 Studio — símbolo del nodo conectado.
 * Los círculos heredan `currentColor`; las líneas usan siempre el azul de marca.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 42"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <line x1="15.3" y1="15.3" x2="8.8" y2="8.8" stroke="#185FA5" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="26.8" y1="15.5" x2="35.1" y2="7.7" stroke="#185FA5" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="27" y1="26.3" x2="35" y2="33.4" stroke="#185FA5" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="21" cy="21" r="8" fill="currentColor" />
      <circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="38" cy="5" r="4" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="38" cy="36" r="4" fill="none" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  );
}

type LogoProps = {
  className?: string;
  /** "light" = marca clara (fondos oscuros) · "dark" = marca oscura (fondos claros) */
  theme?: "light" | "dark";
  withWordmark?: boolean;
  href?: string;
  tagline?: string;
};

export function Logo({
  className,
  theme = "light",
  withWordmark = true,
  href = "/",
  tagline = "Facturas",
}: LogoProps) {
  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-2.5",
        theme === "light" ? "text-hueso" : "text-negro",
        className,
      )}
    >
      <LogoMark className="h-7 w-7 shrink-0" />
      {withWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-sans text-[15px] font-bold tracking-tight">
            Q84 Studio
          </span>
          <span
            className={cn(
              "font-mono text-[8px] uppercase tracking-[0.3em]",
              theme === "light" ? "text-gris" : "text-gris-dark",
            )}
          >
            {tagline}
          </span>
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} aria-label="Q84 Studio — inicio" className="inline-flex">
        {content}
      </Link>
    );
  }
  return content;
}
