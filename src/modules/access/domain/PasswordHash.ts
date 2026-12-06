export class PasswordHash {
  private constructor(readonly value: string) {}

  static of(value: string): PasswordHash {
    return new PasswordHash(value);
  }
}
