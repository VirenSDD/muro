import { PieceId } from "../../domain/piece/PieceId";
import type { Post } from "../../domain/post/Post";
import { PostChange, type PostChangeCommand } from "../PostChange";

export class CaptionVideoPiece extends PostChange<PostChangeCommand & { pieceId: string; caption: string }> {
  protected apply(post: Post, command: { pieceId: string; caption: string }): void {
    post.pieceOfType(PieceId.of(command.pieceId), "video").recaption(command.caption.trim());
  }
}
