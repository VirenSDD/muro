import type { Session } from "../domain/Session";

export interface SessionSealer {
  seal(session: Session): Promise<string>;
  unseal(token: string): Promise<Session | null>;
}
