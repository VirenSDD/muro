import { Identifier } from "@/modules/shared/domain/Identifier";
import { EmailAddress } from "./EmailAddress";
import { PasswordHash } from "./PasswordHash";

export class AuthorId extends Identifier {
  static of(value: string): AuthorId {
    return new AuthorId(value);
  }
}

export interface AuthorPrimitives {
  id: string;
  email: string;
  passwordHash: string;
  sessionVersion: number;
}

export class Author {
  private constructor(
    readonly id: AuthorId,
    readonly email: EmailAddress,
    private currentPasswordHash: PasswordHash,
    private currentSessionVersion: number,
  ) {}

  static register(id: AuthorId, email: EmailAddress, passwordHash: PasswordHash): Author {
    return new Author(id, email, passwordHash, 1);
  }

  static fromPrimitives(primitives: AuthorPrimitives): Author {
    return new Author(
      AuthorId.of(primitives.id),
      EmailAddress.of(primitives.email),
      PasswordHash.of(primitives.passwordHash),
      primitives.sessionVersion,
    );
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

  toPrimitives(): AuthorPrimitives {
    return {
      id: this.id.value,
      email: this.email.value,
      passwordHash: this.currentPasswordHash.value,
      sessionVersion: this.currentSessionVersion,
    };
  }
}
