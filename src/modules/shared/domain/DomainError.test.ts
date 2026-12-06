import { describe, expect, it } from "vitest";
import { DomainError } from "./DomainError";

class ExampleError extends DomainError {
  readonly code = "example";
}

describe("DomainError", () => {
  it("is recognised without relying on the class identity", () => {
    const copiedAcrossBundles = Object.assign(new Error("copy"), { [Symbol.for("muro.domain-error")]: true });

    expect(DomainError.isDomainError(new ExampleError("boom"))).toBe(true);
    expect(DomainError.isDomainError(copiedAcrossBundles)).toBe(true);
    expect(DomainError.isDomainError(new Error("plain"))).toBe(false);
  });
});
