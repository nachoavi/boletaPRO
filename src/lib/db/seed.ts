import "dotenv/config";
import bcrypt from "bcryptjs";

import { db } from "./index";
import { companySettings, folioCounters, users } from "./schema";

async function main() {
  console.log("→ Sembrando datos iniciales…");

  const email = process.env.SEED_USER_EMAIL?.toLowerCase();
  const name = process.env.SEED_USER_NAME ?? "Usuario";
  const password = process.env.SEED_USER_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "Define SEED_USER_EMAIL, SEED_USER_NAME y SEED_USER_PASSWORD en .env.local antes de seed.",
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await db
    .insert(users)
    .values({ email, name, passwordHash })
    .onConflictDoUpdate({
      target: users.email,
      set: { name, passwordHash },
    });
  console.log(`  ✓ Usuario ${email} listo`);

  await db
    .insert(companySettings)
    .values({
      id: 1,
      rut: "00.000.000-0",
      razonSocial: "Q84 Studio SPA",
      giro: "Desarrollo de software",
      direccion: "Sin dirección",
      comuna: "La Unión",
      ciudad: "Los Ríos",
      email,
      brandColor: "#185fa5",
    })
    .onConflictDoNothing();
  console.log("  ✓ company_settings (placeholder) — edita en /mi-empresa");

  for (const tipo of ["factura_afecta", "factura_exenta", "boleta", "cotizacion"] as const) {
    await db
      .insert(folioCounters)
      .values({ tipo, ultimoNumero: 0 })
      .onConflictDoNothing();
  }
  console.log("  ✓ Folio counters inicializados");

  console.log("✔ Seed completado.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
