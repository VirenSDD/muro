import { PasswordHash } from "./PasswordHash";

export interface ReaderAccessPrimitives {
  passwordHash: string;
  sessionVersion: number;
}

export class ReaderAccess {
  private constructor(
    private currentPasswordHash: PasswordHash,
    private currentSessionVersion: number,
  ) {}

  static protectedBy(passwordHash: PasswordHash): ReaderAccess {
    return new ReaderAccess(passwordHash, 1);
  }

  static fromPrimitives(primitives: ReaderAccessPrimitives): ReaderAccess {
    return new ReaderAccess(PasswordHash.of(primitives.passwordHash), primitives.sessionVersion);
  }

  get passwordHash(): PasswordHash {
    return this.currentPasswordHash;
  }

  get sessionVersion(): number {
    return this.currentSessionVersion;
  }

  changePassword(passwordHash: PasswordHash): void {
    this.currentPasswordHash = passwordHash;
    this.currentSessionVersion += 1;
  }

  toPrimitives(): ReaderAccessPrimitives {
    return { passwordHash: this.currentPasswordHash.value, sessionVersion: this.currentSessionVersion };
  }
}
