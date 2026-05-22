import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

type Sql = ReturnType<typeof postgres>;
type Db = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as {
  pgClient?: Sql;
  drizzleDb?: Db;
};

function getClient(): Sql {
  if (globalForDb.pgClient) return globalForDb.pgClient;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL no está definido.");
  const client = postgres(url, { max: 5, idle_timeout: 20, prepare: false });
  if (process.env.NODE_ENV !== "production") {
    globalForDb.pgClient = client;
  }
  return client;
}

export const db: Db = new Proxy({} as Db, {
  get(_target, prop) {
    if (!globalForDb.drizzleDb) {
      globalForDb.drizzleDb = drizzle(getClient(), { schema });
    }
    return Reflect.get(globalForDb.drizzleDb, prop);
  },
});

export { schema };
