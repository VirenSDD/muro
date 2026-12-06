import { PieceId } from "../../domain/piece/PieceId";
import type { Post } from "../../domain/post/Post";
import { PostChange, type PostChangeCommand } from "../PostChange";

export class ChoosePostCover extends PostChange<PostChangeCommand & { pieceId: string }> {
  protected apply(post: Post, command: { pieceId: string }): void {
    post.chooseCover(PieceId.of(command.pieceId));
  }
}
