import { migrateDatabase } from "@/modules/shared/infrastructure/postgres/migrateDatabase";
import { integrationEnvironment } from "./environment";

export default async function setup() {
  await migrateDatabase(integrationEnvironment.databaseUrl);
}
