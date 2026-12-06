import type { PasswordHasher } from "../domain/PasswordHasher";
import { PlainPassword } from "../domain/PlainPassword";
import { ReaderAccess } from "../domain/ReaderAccess";
import type { ReaderAccessRepository } from "../domain/ReaderAccessRepository";

export class ChangeReaderPassword {
  constructor(
    private readonly readerAccess: ReaderAccessRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute(command: { newPassword: string }): Promise<void> {
    const passwordHash = await this.hasher.hash(PlainPassword.strong(command.newPassword));
    const access = await this.readerAccess.current();
    if (access) {
      access.changePassword(passwordHash);
      await this.readerAccess.save(access);
      return;
    }
    await this.readerAccess.save(ReaderAccess.protectedBy(passwordHash));
  }
}
