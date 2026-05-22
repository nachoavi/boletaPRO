import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CtaButtonProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "outline" | "light";
  external?: boolean;
  showArrow?: boolean;
  className?: string;
};

const VARIANTS: Record<NonNullable<CtaButtonProps["variant"]>, string> = {
  primary: "bg-azul text-white hover:bg-[#1b6cba]",
  outline:
    "border border-white/15 bg-transparent text-hueso hover:bg-white/[0.06]",
  light: "bg-hueso text-negro hover:bg-white",
};

/** Botón CTA de marca: forma de píldora, etiqueta monospace en mayúsculas. */
export function CtaButton({
  href,
  children,
  variant = "primary",
  external = false,
  showArrow = true,
  className,
}: CtaButtonProps) {
  const linkProps = external
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <Button
      asChild
      size="lg"
      className={cn(
        "h-12 gap-2 rounded-full px-6 font-mono text-[12px] font-semibold uppercase tracking-[0.13em]",
        VARIANTS[variant],
        className,
      )}
    >
      <Link href={href} {...linkProps}>
        {children}
        {showArrow && (
          <ArrowRight className="size-4 transition-transform duration-300 group-hover/button:translate-x-0.5" />
        )}
      </Link>
    </Button>
  );
}
