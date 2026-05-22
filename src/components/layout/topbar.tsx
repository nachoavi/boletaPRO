import { LogOut } from "lucide-react";

import { signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";

type Props = {
  userEmail?: string | null;
};

export function Topbar({ userEmail }: Props) {
  return (
    <header className="flex h-14 items-center justify-end gap-3 border-b border-white/8 bg-negro/60 px-6 backdrop-blur">
      {userEmail && (
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-gris">
          {userEmail}
        </span>
      )}
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/login" });
        }}
      >
        <Button type="submit" variant="ghost" size="sm" className="text-gris hover:text-hueso">
          <LogOut className="size-4" />
          Salir
        </Button>
      </form>
    </header>
  );
}
