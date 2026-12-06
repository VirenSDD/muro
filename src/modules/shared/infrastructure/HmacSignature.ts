import { createHmac, timingSafeEqual } from "node:crypto";

export class HmacSignature {
  constructor(private readonly secret: string) {}

  sign(message: string): string {
    return createHmac("sha256", this.secret).update(message).digest("base64url");
  }

  isValid(message: string, signature: string): boolean {
    const expected = Buffer.from(this.sign(message));
    const received = Buffer.from(signature);
    return expected.length === received.length && timingSafeEqual(expected, received);
  }
}
