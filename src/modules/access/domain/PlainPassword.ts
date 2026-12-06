import { DomainError } from "@/modules/shared/domain/DomainError";

export class WeakPasswordError extends DomainError {
  readonly code = "weak_password";

  constructor() {
    super(`A password needs at least ${PlainPassword.minimumLength} characters`);
  }
}

export class PlainPassword {
  static readonly minimumLength = 10;

  private constructor(readonly value: string) {}

  static strong(value: string): PlainPassword {
    if (value.length < PlainPassword.minimumLength) {
      throw new WeakPasswordError();
    }
    return new PlainPassword(value);
  }

  static attempt(value: string): PlainPassword {
    return new PlainPassword(value);
  }
}
