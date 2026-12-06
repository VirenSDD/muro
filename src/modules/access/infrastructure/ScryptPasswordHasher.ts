import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
import { PasswordHash } from "../domain/PasswordHash";
import type { PasswordHasher } from "../domain/PasswordHasher";
import type { PlainPassword } from "../domain/PlainPassword";

const deriveKey = (password: string, salt: Buffer, keyLength: number, options: ScryptOptions) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, keyLength, options, (error, key) => (error ? reject(error) : resolve(key))),
  );

export class ScryptPasswordHasher implements PasswordHasher {
  private static readonly algorithm = "scrypt";
  private static readonly keyLength = 64;
  private static readonly options = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

  async hash(password: PlainPassword): Promise<PasswordHash> {
    const salt = randomBytes(16);
    const key = await deriveKey(password.value, salt, ScryptPasswordHasher.keyLength, ScryptPasswordHasher.options);
    const { N, r, p } = ScryptPasswordHasher.options;
    return PasswordHash.of(
      [ScryptPasswordHasher.algorithm, N, r, p, salt.toString("base64url"), key.toString("base64url")].join("$"),
    );
  }

  async matches(password: PlainPassword, hash: PasswordHash): Promise<boolean> {
    const [algorithm, cost, blockSize, parallelization, encodedSalt, encodedKey] = hash.value.split("$");
    if (algorithm !== ScryptPasswordHasher.algorithm || !encodedSalt || !encodedKey) {
      return false;
    }
    const expectedKey = Buffer.from(encodedKey, "base64url");
    const derivedKey = await deriveKey(password.value, Buffer.from(encodedSalt, "base64url"), expectedKey.length, {
      N: Number(cost),
      r: Number(blockSize),
      p: Number(parallelization),
      maxmem: ScryptPasswordHasher.options.maxmem,
    });
    return timingSafeEqual(derivedKey, expectedKey);
  }
}
