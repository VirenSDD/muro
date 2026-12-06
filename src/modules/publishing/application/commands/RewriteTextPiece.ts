import { PieceId } from "../../domain/piece/PieceId";
import type { Post } from "../../domain/post/Post";
import { PostChange, type PostChangeCommand } from "../PostChange";

export class RewriteTextPiece extends PostChange<PostChangeCommand & { pieceId: string; body: string }> {
  protected apply(post: Post, command: { pieceId: string; body: string }): void {
    post.pieceOfType(PieceId.of(command.pieceId), "text").rewrite(command.body);
  }
}
