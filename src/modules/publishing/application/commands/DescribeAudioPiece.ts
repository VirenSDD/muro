import { PieceId } from "../../domain/piece/PieceId";
import type { Post } from "../../domain/post/Post";
import { PostChange, type PostChangeCommand } from "../PostChange";

export class DescribeAudioPiece extends PostChange<PostChangeCommand & { pieceId: string; title: string }> {
  protected apply(post: Post, command: { pieceId: string; title: string }): void {
    post.pieceOfType(PieceId.of(command.pieceId), "audio").retitle(command.title.trim());
  }
}
