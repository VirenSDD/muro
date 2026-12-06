import { ReaderAccess, type ReaderAccessPrimitives } from "../domain/ReaderAccess";
import type { ReaderAccessRepository } from "../domain/ReaderAccessRepository";

export class InMemoryReaderAccessRepository implements ReaderAccessRepository {
  private primitives: ReaderAccessPrimitives | null = null;

  async current(): Promise<ReaderAccess | null> {
    return this.primitives ? ReaderAccess.fromPrimitives(this.primitives) : null;
  }

  async save(access: ReaderAccess): Promise<void> {
    this.primitives = access.toPrimitives();
  }
}
