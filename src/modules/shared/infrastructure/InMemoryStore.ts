export class InMemoryStore<Primitives> {
  private readonly records = new Map<string, Primitives>();

  put(key: string, primitives: Primitives): void {
    this.records.set(key, structuredClone(primitives));
  }

  get(key: string): Primitives | null {
    const record = this.records.get(key);
    return record ? structuredClone(record) : null;
  }

  remove(key: string): void {
    this.records.delete(key);
  }

  all(): Primitives[] {
    return [...this.records.values()].map((record) => structuredClone(record));
  }

  isEmpty(): boolean {
    return this.records.size === 0;
  }
}
