import type { Author, AuthorId } from "./Author";
import type { EmailAddress } from "./EmailAddress";

export interface AuthorRepository {
  save(author: Author): Promise<void>;
  findById(id: AuthorId): Promise<Author | null>;
  findByEmail(email: EmailAddress): Promise<Author | null>;
  exists(): Promise<boolean>;
}
