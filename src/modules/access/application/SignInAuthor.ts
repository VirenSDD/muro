import type { Clock } from "@/modules/shared/domain/Clock";
import { InvalidCredentialsError } from "../domain/AccessErrors";
import type { AuthorRepository } from "../domain/AuthorRepository";
import { EmailAddress } from "../domain/EmailAddress";
import type { PasswordHasher } from "../domain/PasswordHasher";
import { PlainPassword } from "../domain/PlainPassword";
import { Session } from "../domain/Session";
import type { IssuedSession } from "./IssuedSession";
import { expirationAfterDays, type SessionLifetimes } from "./SessionLifetimes";
import type { SessionSealer } from "./SessionSealer";

export class SignInAuthor {
  constructor(
    private readonly authors: AuthorRepository,
    private readonly hasher: PasswordHasher,
    private readonly sealer: SessionSealer,
    private readonly clock: Clock,
    private readonly lifetimes: SessionLifetimes,
  ) {}

  async execute(command: { email: string; password: string }): Promise<IssuedSession> {
    const author = await this.authors.findByEmail(EmailAddress.of(command.email));
    if (!author) {
      throw new InvalidCredentialsError();
    }
    const fits = await this.hasher.matches(PlainPassword.attempt(command.password), author.passwordHash);
    if (!fits) {
      throw new InvalidCredentialsError();
    }
    const expiresAt = expirationAfterDays(this.clock.now(), this.lifetimes.authorSessionInDays);
    const token = await this.sealer.seal(Session.forAuthor(author.id.value, author.sessionVersion, expiresAt));
    return { token, expiresAt };
  }
}
