import { beforeEach, describe, expect, it } from "vitest";
import { FixedClock } from "@/test/FixedClock";
import { SequentialIdentifierGenerator } from "@/test/SequentialIdentifierGenerator";
import { InvalidCredentialsError } from "../domain/AccessErrors";
import { WeakPasswordError } from "../domain/PlainPassword";
import { HmacSessionSealer } from "../infrastructure/HmacSessionSealer";
import { InMemoryAuthorRepository } from "../infrastructure/InMemoryAuthorRepository";
import { InMemoryReaderAccessRepository } from "../infrastructure/InMemoryReaderAccessRepository";
import { ScryptPasswordHasher } from "../infrastructure/ScryptPasswordHasher";
import { AuthenticateSession } from "./AuthenticateSession";
import { ChangeReaderPassword } from "./ChangeReaderPassword";
import { RegisterAuthor } from "./RegisterAuthor";
import { SignInAuthor } from "./SignInAuthor";
import { UnlockReaderAccess } from "./UnlockReaderAccess";

const buildAccess = () => {
  const authors = new InMemoryAuthorRepository();
  const readerAccess = new InMemoryReaderAccessRepository();
  const hasher = new ScryptPasswordHasher();
  const sealer = new HmacSessionSealer("a-test-secret-that-is-long-enough-for-hmac");
  const clock = new FixedClock();
  const lifetimes = { readerSessionInDays: 30, authorSessionInDays: 7 };
  return {
    clock,
    sealer,
    registerAuthor: new RegisterAuthor(authors, hasher, new SequentialIdentifierGenerator()),
    signInAuthor: new SignInAuthor(authors, hasher, sealer, clock, lifetimes),
    changeReaderPassword: new ChangeReaderPassword(readerAccess, hasher),
    unlockReaderAccess: new UnlockReaderAccess(readerAccess, hasher, sealer, clock, lifetimes),
    authenticateSession: new AuthenticateSession(sealer, authors, readerAccess, clock),
  };
};

describe("Access", () => {
  let access: ReturnType<typeof buildAccess>;

  beforeEach(() => {
    access = buildAccess();
  });

  it("lets readers in with the shared password only", async () => {
    await access.changeReaderPassword.execute({ newPassword: "piezas-que-encajan" });

    await expect(access.unlockReaderAccess.execute({ password: "otra-cosa" })).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    );
    const { token } = await access.unlockReaderAccess.execute({ password: "piezas-que-encajan" });
    const session = await access.authenticateSession.execute({ token });

    expect(session?.role).toBe("reader");
    expect(session?.canWrite()).toBe(false);
  });

  it("closes every reader session when the password changes", async () => {
    await access.changeReaderPassword.execute({ newPassword: "piezas-que-encajan" });
    const { token } = await access.unlockReaderAccess.execute({ password: "piezas-que-encajan" });

    await access.changeReaderPassword.execute({ newPassword: "un-puzzle-distinto" });

    expect(await access.authenticateSession.execute({ token })).toBeNull();
  });

  it("expires sessions", async () => {
    await access.registerAuthor.execute({ email: "author@example.com", password: "una-clave-larga" });
    const { token } = await access.signInAuthor.execute({ email: "Author@Example.com", password: "una-clave-larga" });

    expect((await access.authenticateSession.execute({ token }))?.canWrite()).toBe(true);
    access.clock.advanceByDays(8);
    expect(await access.authenticateSession.execute({ token })).toBeNull();
  });

  it("rejects tampered tokens", async () => {
    await access.registerAuthor.execute({ email: "author@example.com", password: "una-clave-larga" });
    const { token } = await access.signInAuthor.execute({ email: "author@example.com", password: "una-clave-larga" });
    const [, signature] = token.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({ role: "author", subject: "someone-else", version: 1, expiresAt: Date.now() * 2 }),
    ).toString("base64url");

    expect(await access.authenticateSession.execute({ token: `${forgedPayload}.${signature}` })).toBeNull();
  });

  it("asks for strong passwords", async () => {
    await expect(access.changeReaderPassword.execute({ newPassword: "corta" })).rejects.toBeInstanceOf(
      WeakPasswordError,
    );
  });
});
