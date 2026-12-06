import type { IdentifierGenerator } from "@/modules/shared/domain/IdentifierGenerator";
import { PieceFactory } from "../../domain/piece/PieceFactory";
import { PieceId } from "../../domain/piece/PieceId";
import type { Post } from "../../domain/post/Post";
import type { PostRepository } from "../../domain/post/PostRepository";
import { PostChange, type PostChangeCommand } from "../PostChange";

export class AddPiece extends PostChange<PostChangeCommand & { type: string }, { pieceId: string }> {
  constructor(
    posts: PostRepository,
    private readonly identifiers: IdentifierGenerator,
  ) {
    super(posts);
  }

  protected apply(post: Post, command: { type: string }): { pieceId: string } {
    const piece = PieceFactory.blank(command.type, PieceId.of(this.identifiers.next()));
    post.addPiece(piece);
    return { pieceId: piece.id.value };
  }
}
