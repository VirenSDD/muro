import { DomainError } from "@/modules/shared/domain/DomainError";

export class InvalidEmailAddressError extends DomainError {
  readonly code = "invalid_email_address";

  constructor(value: string) {
    super(`"${value}" is not a valid email address`);
  }
}

export class EmailAddress {
  private static readonly validFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  private constructor(readonly value: string) {}

  static of(rawValue: string): EmailAddress {
    const value = rawValue.trim().toLowerCase();
    if (!EmailAddress.validFormat.test(value)) {
      throw new InvalidEmailAddressError(rawValue);
    }
    return new EmailAddress(value);
  }
}
