import { sql } from "drizzle-orm";
import { afterAll } from "vitest";
import { connectToPostgres, type PostgresDatabase } from "@/modules/shared/infrastructure/postgres/PostgresDatabase";
import { integrationEnvironment } from "./environment";

export const connectToTestDatabase = () => {
  const connection = connectToPostgres(integrationEnvironment.databaseUrl, 2);
  afterAll(() => connection.close());
  return {
    freshDatabase: async (): Promise<PostgresDatabase> => {
      await connection.database.execute(sql`TRUNCATE posts, pieces, media_assets, authors, reader_access CASCADE`);
      return connection.database;
    },
  };
};
