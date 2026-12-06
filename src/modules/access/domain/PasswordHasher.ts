import type { PasswordHash } from "./PasswordHash";
import type { PlainPassword } from "./PlainPassword";

export interface PasswordHasher {
  hash(password: PlainPassword): Promise<PasswordHash>;
  matches(password: PlainPassword, hash: PasswordHash): Promise<boolean>;
}
