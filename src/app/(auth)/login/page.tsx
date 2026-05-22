import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

import { signIn } from "@/lib/auth";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

async function loginAction(formData: FormData) {
  "use server";
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  try {
    await signIn("credentials", { email, password, redirectTo: "/" });
  } catch (err) {
    if (err instanceof AuthError) {
      redirect("/login?error=invalid");
    }
    throw err;
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="relative w-full max-w-md rounded-xl border border-white/8 bg-carbon/90 p-8 shadow-2xl backdrop-blur">
      <div className="absolute top-0 right-0 left-0 h-[2px] bg-azul" />
      <div className="mb-8 flex items-center justify-between">
        <Logo tagline="Facturas" href={undefined} />
      </div>
      <Eyebrow>Acceso interno</Eyebrow>
      <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-hueso">
        Ingresa a tu <span className="text-azul">cuenta.</span>
      </h1>

      <form action={loginAction} className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="tu@email.com"
            className="h-11 border-white/14 bg-negro/60 text-hueso placeholder:text-gris/60"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password" className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">
            Contraseña
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="h-11 border-white/14 bg-negro/60 text-hueso"
          />
        </div>

        {error === "invalid" && (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            Email o contraseña incorrectos.
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          className="h-12 w-full rounded-full bg-azul font-mono text-[12px] font-semibold tracking-[0.13em] text-white uppercase hover:bg-[#1b6cba]"
        >
          Entrar
        </Button>
      </form>
    </div>
  );
}
