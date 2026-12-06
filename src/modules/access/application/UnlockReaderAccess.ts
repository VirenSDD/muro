import type { Clock } from "@/modules/shared/domain/Clock";
import { InvalidCredentialsError, ReaderAccessNotConfiguredError } from "../domain/AccessErrors";
import type { PasswordHasher } from "../domain/PasswordHasher";
import { PlainPassword } from "../domain/PlainPassword";
import type { ReaderAccessRepository } from "../domain/ReaderAccessRepository";
import { Session } from "../domain/Session";
import type { IssuedSession } from "./IssuedSession";
import { expirationAfterDays, type SessionLifetimes } from "./SessionLifetimes";
import type { SessionSealer } from "./SessionSealer";

export class UnlockReaderAccess {
  constructor(
    private readonly readerAccess: ReaderAccessRepository,
    private readonly hasher: PasswordHasher,
    private readonly sealer: SessionSealer,
    private readonly clock: Clock,
    private readonly lifetimes: SessionLifetimes,
  ) {}

  async execute(command: { password: string }): Promise<IssuedSession> {
    const access = await this.readerAccess.current();
    if (!access) {
      throw new ReaderAccessNotConfiguredError();
    }
    const fits = await this.hasher.matches(PlainPassword.attempt(command.password), access.passwordHash);
    if (!fits) {
      throw new InvalidCredentialsError();
    }
    const expiresAt = expirationAfterDays(this.clock.now(), this.lifetimes.readerSessionInDays);
    const token = await this.sealer.seal(Session.forReader(access.sessionVersion, expiresAt));
    return { token, expiresAt };
  }
}
