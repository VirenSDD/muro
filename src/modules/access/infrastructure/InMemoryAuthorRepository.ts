import { InMemoryStore } from "@/modules/shared/infrastructure/InMemoryStore";
import { Author, type AuthorId, type AuthorPrimitives } from "../domain/Author";
import type { AuthorRepository } from "../domain/AuthorRepository";
import type { EmailAddress } from "../domain/EmailAddress";

export class InMemoryAuthorRepository implements AuthorRepository {
  private readonly store = new InMemoryStore<AuthorPrimitives>();

  async save(author: Author): Promise<void> {
    this.store.put(author.id.value, author.toPrimitives());
  }

  async findById(id: AuthorId): Promise<Author | null> {
    const primitives = this.store.get(id.value);
    return primitives ? Author.fromPrimitives(primitives) : null;
  }

  async findByEmail(email: EmailAddress): Promise<Author | null> {
    const primitives = this.store.all().find((author) => author.email === email.value);
    return primitives ? Author.fromPrimitives(primitives) : null;
  }

  async exists(): Promise<boolean> {
    return !this.store.isEmpty();
  }
}
