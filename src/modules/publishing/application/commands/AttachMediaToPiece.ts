import { DomainError } from "@/modules/shared/domain/DomainError";
import { MediaReference } from "../../domain/piece/MediaReference";
import { PieceId } from "../../domain/piece/PieceId";
import type { Post } from "../../domain/post/Post";
import type { PostRepository } from "../../domain/post/PostRepository";
import type { MediaCatalog } from "../ports/MediaCatalog";
import { PostChange, type PostChangeCommand } from "../PostChange";

export class MediaNotAvailableError extends DomainError {
  readonly code = "media_not_available";

  constructor(mediaId: string) {
    super(`Media "${mediaId}" is not ready to be used`);
  }
}

export class AttachMediaToPiece extends PostChange<PostChangeCommand & { pieceId: string; mediaId: string }> {
  constructor(
    posts: PostRepository,
    private readonly catalog: MediaCatalog,
  ) {
    super(posts);
  }

  protected async apply(post: Post, command: { pieceId: string; mediaId: string }): Promise<void> {
    const piece = post.mediaPieceById(PieceId.of(command.pieceId));
    const kind = await this.catalog.kindOfReadyMedia(command.mediaId);
    if (!kind) {
      throw new MediaNotAvailableError(command.mediaId);
    }
    piece.attach(MediaReference.of(command.mediaId), kind);
  }
}
