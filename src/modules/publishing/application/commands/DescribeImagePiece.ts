import { PieceId } from "../../domain/piece/PieceId";
import type { Post } from "../../domain/post/Post";
import { PostChange, type PostChangeCommand } from "../PostChange";

type DescribeImagePieceCommand = PostChangeCommand & { pieceId: string; altText: string; caption: string };

export class DescribeImagePiece extends PostChange<DescribeImagePieceCommand> {
  protected apply(post: Post, command: DescribeImagePieceCommand): void {
    post.pieceOfType(PieceId.of(command.pieceId), "image").describe(command.altText.trim(), command.caption.trim());
  }
}
