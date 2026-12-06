import type { MediaReference } from "./MediaReference";
import type { PieceId } from "./PieceId";
import type { PiecePrimitives, PieceType } from "./PiecePrimitives";
import type { PieceVisitor } from "./PieceVisitor";
import type { PieceWidth } from "./PieceWidth";

export abstract class Piece {
  abstract readonly type: PieceType;

  protected constructor(
    readonly id: PieceId,
    private currentWidth: PieceWidth,
  ) {}

  get width(): PieceWidth {
    return this.currentWidth;
  }

  resizeTo(width: PieceWidth): void {
    this.currentWidth = width;
  }

  canBeCover(): boolean {
    return false;
  }

  referencedMedia(): MediaReference[] {
    return [];
  }

  abstract isReadyToPublish(): boolean;

  abstract accept<Result>(visitor: PieceVisitor<Result>): Result;

  abstract toPrimitives(): PiecePrimitives;
}
