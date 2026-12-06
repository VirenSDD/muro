import { randomUUID } from "node:crypto";
import type { IdentifierGenerator } from "../domain/IdentifierGenerator";

export class RandomIdentifierGenerator implements IdentifierGenerator {
  next(): string {
    return randomUUID();
  }
}
