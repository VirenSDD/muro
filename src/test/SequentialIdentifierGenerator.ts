import type { IdentifierGenerator } from "@/modules/shared/domain/IdentifierGenerator";

export class SequentialIdentifierGenerator implements IdentifierGenerator {
  private counter = 0;

  next(): string {
    this.counter += 1;
    return `identifier-${String(this.counter).padStart(4, "0")}`;
  }
}
