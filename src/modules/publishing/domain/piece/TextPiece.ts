import { Piece } from "./Piece";
import { PieceId } from "./PieceId";
import type { TextPiecePrimitives } from "./PiecePrimitives";
import type { PieceVisitor } from "./PieceVisitor";
import { PieceWidth } from "./PieceWidth";

export class TextPiece extends Piece {
  readonly type = "text";

  private constructor(
    id: PieceId,
    width: PieceWidth,
    private currentBody: string,
  ) {
    super(id, width);
  }

  static blank(id: PieceId): TextPiece {
    return new TextPiece(id, PieceWidth.full, "");
  }

  static fromPrimitives(primitives: TextPiecePrimitives): TextPiece {
    return new TextPiece(PieceId.of(primitives.id), PieceWidth.from(primitives.width), primitives.body);
  }

  get body(): string {
    return this.currentBody;
  }

  paragraphs(): string[] {
    return this.currentBody
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter((paragraph) => paragraph.length > 0);
  }

  rewrite(body: string): void {
    this.currentBody = body;
  }

  isReadyToPublish(): boolean {
    return this.paragraphs().length > 0;
  }

  accept<Result>(visitor: PieceVisitor<Result>): Result {
    return visitor.visitText(this);
  }

  toPrimitives(): TextPiecePrimitives {
    return { type: this.type, id: this.id.value, width: this.width.value, body: this.currentBody };
  }
}
