import { PieceId } from "../../domain/piece/PieceId";
import type { Post } from "../../domain/post/Post";
import { PostChange, type PostChangeCommand } from "../PostChange";

export class MovePiece extends PostChange<PostChangeCommand & { pieceId: string; targetPosition: number }> {
  protected apply(post: Post, command: { pieceId: string; targetPosition: number }): void {
    post.movePiece(PieceId.of(command.pieceId), command.targetPosition);
  }
}
