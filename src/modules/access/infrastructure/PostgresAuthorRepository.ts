import { eq } from "drizzle-orm";
import type { PostgresDatabase } from "@/modules/shared/infrastructure/postgres/PostgresDatabase";
import { authors } from "@/modules/shared/infrastructure/postgres/schema";
import { Author, type AuthorId } from "../domain/Author";
import type { AuthorRepository } from "../domain/AuthorRepository";
import type { EmailAddress } from "../domain/EmailAddress";

export class PostgresAuthorRepository implements AuthorRepository {
  constructor(private readonly database: PostgresDatabase) {}

  async save(author: Author): Promise<void> {
    const record = author.toPrimitives();
    await this.database.insert(authors).values(record).onConflictDoUpdate({ target: authors.id, set: record });
  }

  async findById(id: AuthorId): Promise<Author | null> {
    const [record] = await this.database.select().from(authors).where(eq(authors.id, id.value));
    return record ? Author.fromPrimitives(record) : null;
  }

  async findByEmail(email: EmailAddress): Promise<Author | null> {
    const [record] = await this.database.select().from(authors).where(eq(authors.email, email.value));
    return record ? Author.fromPrimitives(record) : null;
  }

  async exists(): Promise<boolean> {
    const records = await this.database.select({ id: authors.id }).from(authors).limit(1);
    return records.length > 0;
  }
}
