import { DomainError } from "./DomainError";

export class InvalidIdentifierError extends DomainError {
  readonly code = "invalid_identifier";

  constructor(value: string) {
    super(`"${value}" is not a valid identifier`);
  }
}

export abstract class Identifier {
  private static readonly validFormat = /^[A-Za-z0-9_-]{8,64}$/;

  protected constructor(readonly value: string) {
    if (!Identifier.validFormat.test(value)) {
      throw new InvalidIdentifierError(value);
    }
  }

  equals(other: Identifier): boolean {
    return this.constructor === other.constructor && this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
