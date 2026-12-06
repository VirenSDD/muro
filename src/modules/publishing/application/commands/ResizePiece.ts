import { PieceId } from "../../domain/piece/PieceId";
import { PieceWidth } from "../../domain/piece/PieceWidth";
import type { Post } from "../../domain/post/Post";
import { PostChange, type PostChangeCommand } from "../PostChange";

export class ResizePiece extends PostChange<PostChangeCommand & { pieceId: string; width: string }> {
  protected apply(post: Post, command: { pieceId: string; width: string }): void {
    post.resizePiece(PieceId.of(command.pieceId), PieceWidth.from(command.width));
  }
}
