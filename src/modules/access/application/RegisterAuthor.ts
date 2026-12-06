import type { IdentifierGenerator } from "@/modules/shared/domain/IdentifierGenerator";
import { AuthorAlreadyRegisteredError } from "../domain/AccessErrors";
import { Author, AuthorId } from "../domain/Author";
import type { AuthorRepository } from "../domain/AuthorRepository";
import { EmailAddress } from "../domain/EmailAddress";
import type { PasswordHasher } from "../domain/PasswordHasher";
import { PlainPassword } from "../domain/PlainPassword";

export class RegisterAuthor {
  constructor(
    private readonly authors: AuthorRepository,
    private readonly hasher: PasswordHasher,
    private readonly identifiers: IdentifierGenerator,
  ) {}

  async execute(command: { email: string; password: string }): Promise<void> {
    if (await this.authors.exists()) {
      throw new AuthorAlreadyRegisteredError();
    }
    const passwordHash = await this.hasher.hash(PlainPassword.strong(command.password));
    const author = Author.register(AuthorId.of(this.identifiers.next()), EmailAddress.of(command.email), passwordHash);
    await this.authors.save(author);
  }
}
