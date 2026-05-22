"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  Gauge,
  Receipt,
  Settings,
  Users,
  Wallet,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard", icon: Gauge },
  { href: "/documentos", label: "Documentos", icon: Receipt },
  { href: "/cotizaciones", label: "Cotizaciones", icon: FileText },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/servicios", label: "Servicios", icon: Wallet },
  { href: "/mi-empresa", label: "Mi empresa", icon: Settings },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="relative hidden w-64 shrink-0 border-r border-white/8 bg-carbon md:flex md:flex-col">
      <div className="grid-dark pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative border-b border-white/8 px-6 py-6">
        <Logo tagline="Facturas" />
      </div>
      <nav className="relative flex-1 px-3 py-4">
        <ul className="space-y-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-gris transition-colors hover:bg-white/[0.04] hover:text-hueso",
                    active && "bg-white/[0.05] text-hueso",
                  )}
                >
                  {active && (
                    <span className="absolute top-1 bottom-1 left-0 w-[2px] rounded-full bg-azul" />
                  )}
                  <Icon className="size-4 shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
