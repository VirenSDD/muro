import { eq } from "drizzle-orm";
import type { PostgresDatabase } from "@/modules/shared/infrastructure/postgres/PostgresDatabase";
import { readerAccess } from "@/modules/shared/infrastructure/postgres/schema";
import { ReaderAccess } from "../domain/ReaderAccess";
import type { ReaderAccessRepository } from "../domain/ReaderAccessRepository";

export class PostgresReaderAccessRepository implements ReaderAccessRepository {
  private static readonly singletonId = "reader";

  constructor(private readonly database: PostgresDatabase) {}

  async current(): Promise<ReaderAccess | null> {
    const [record] = await this.database
      .select()
      .from(readerAccess)
      .where(eq(readerAccess.id, PostgresReaderAccessRepository.singletonId));
    return record ? ReaderAccess.fromPrimitives(record) : null;
  }

  async save(access: ReaderAccess): Promise<void> {
    const record = { id: PostgresReaderAccessRepository.singletonId, ...access.toPrimitives() };
    await this.database.insert(readerAccess).values(record).onConflictDoUpdate({ target: readerAccess.id, set: record });
  }
}
