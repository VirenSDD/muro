import type { Clock } from "@/modules/shared/domain/Clock";
import { AuthorId } from "../domain/Author";
import type { AuthorRepository } from "../domain/AuthorRepository";
import type { ReaderAccessRepository } from "../domain/ReaderAccessRepository";
import type { Session } from "../domain/Session";
import type { SessionSealer } from "./SessionSealer";

export class AuthenticateSession {
  constructor(
    private readonly sealer: SessionSealer,
    private readonly authors: AuthorRepository,
    private readonly readerAccess: ReaderAccessRepository,
    private readonly clock: Clock,
  ) {}

  async execute(command: { token: string | undefined }): Promise<Session | null> {
    if (!command.token) {
      return null;
    }
    const session = await this.sealer.unseal(command.token);
    if (!session || session.isExpiredAt(this.clock.now())) {
      return null;
    }
    const currentVersion = await this.currentVersionFor(session);
    return currentVersion === session.version ? session : null;
  }

  private async currentVersionFor(session: Session): Promise<number | null> {
    if (session.isAuthor()) {
      const author = await this.authors.findById(AuthorId.of(session.subject));
      return author?.sessionVersion ?? null;
    }
    const access = await this.readerAccess.current();
    return access?.sessionVersion ?? null;
  }
}
