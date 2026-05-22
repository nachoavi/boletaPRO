import { LogoMark } from "@/components/brand/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-negro px-4 py-12">
      <div className="grid-dark pointer-events-none absolute inset-0" />
      <LogoMark className="pointer-events-none absolute -bottom-32 -left-24 h-[28rem] w-[28rem] text-white/[0.02]" />
      <div className="absolute top-0 bottom-0 left-0 w-1 bg-azul" />
      {children}
    </div>
  );
}
