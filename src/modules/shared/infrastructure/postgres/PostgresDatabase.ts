import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type PostgresDatabase = PgDatabase<PgQueryResultHKT, typeof schema>;

export interface PostgresConnection {
  database: PostgresDatabase;
  close(): Promise<void>;
}

export const connectToPostgres = (connectionString: string, maximumConnections = 5): PostgresConnection => {
  const pool = new Pool({ connectionString, max: maximumConnections });
  return { database: drizzle({ client: pool, schema }), close: () => pool.end() };
};
