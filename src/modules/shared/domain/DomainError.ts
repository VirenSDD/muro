const domainErrorBrand = Symbol.for("muro.domain-error");

export abstract class DomainError extends Error {
  abstract readonly code: string;
  readonly [domainErrorBrand] = true;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }

  static isDomainError(error: unknown): error is DomainError {
    return typeof error === "object" && error !== null && domainErrorBrand in error;
  }
}
