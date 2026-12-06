export type SessionRole = "reader" | "author";

export interface SessionPrimitives {
  role: SessionRole;
  subject: string;
  version: number;
  expiresAt: number;
}

export class Session {
  private static readonly readerSubject = "reader";

  private constructor(
    readonly role: SessionRole,
    readonly subject: string,
    readonly version: number,
    readonly expiresAt: Date,
  ) {}

  static forReader(version: number, expiresAt: Date): Session {
    return new Session("reader", Session.readerSubject, version, expiresAt);
  }

  static forAuthor(authorId: string, version: number, expiresAt: Date): Session {
    return new Session("author", authorId, version, expiresAt);
  }

  static fromPrimitives(primitives: SessionPrimitives): Session {
    return new Session(primitives.role, primitives.subject, primitives.version, new Date(primitives.expiresAt));
  }

  isExpiredAt(now: Date): boolean {
    return now.getTime() >= this.expiresAt.getTime();
  }

  isAuthor(): boolean {
    return this.role === "author";
  }

  canWrite(): boolean {
    return this.isAuthor();
  }

  toPrimitives(): SessionPrimitives {
    return { role: this.role, subject: this.subject, version: this.version, expiresAt: this.expiresAt.getTime() };
  }
}
