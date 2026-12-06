import { HmacSignature } from "@/modules/shared/infrastructure/HmacSignature";
import type { SessionSealer } from "../application/SessionSealer";
import { Session, type SessionPrimitives } from "../domain/Session";

export class HmacSessionSealer implements SessionSealer {
  private readonly signature: HmacSignature;

  constructor(secret: string) {
    this.signature = new HmacSignature(secret);
  }

  async seal(session: Session): Promise<string> {
    const payload = Buffer.from(JSON.stringify(session.toPrimitives())).toString("base64url");
    return `${payload}.${this.signature.sign(payload)}`;
  }

  async unseal(token: string): Promise<Session | null> {
    const [payload, signature] = token.split(".");
    if (!payload || !signature || !this.signature.isValid(payload, signature)) {
      return null;
    }
    const primitives = this.parse(payload);
    return primitives ? Session.fromPrimitives(primitives) : null;
  }

  private parse(payload: string): SessionPrimitives | null {
    try {
      const candidate = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
      const hasExpectedShape =
        (candidate.role === "reader" || candidate.role === "author") &&
        typeof candidate.subject === "string" &&
        Number.isInteger(candidate.version) &&
        Number.isFinite(candidate.expiresAt);
      return hasExpectedShape ? candidate : null;
    } catch {
      return null;
    }
  }
}
