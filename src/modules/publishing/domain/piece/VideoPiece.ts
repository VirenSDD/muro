import { MediaPiece } from "./MediaPiece";
import { MediaReference } from "./MediaReference";
import { PieceId } from "./PieceId";
import type { VideoPiecePrimitives } from "./PiecePrimitives";
import type { PieceVisitor } from "./PieceVisitor";
import { PieceWidth } from "./PieceWidth";

export class VideoPiece extends MediaPiece {
  readonly type = "video";
  readonly acceptedMediaKind = "video";

  private constructor(
    id: PieceId,
    width: PieceWidth,
    media: MediaReference | null,
    private currentCaption: string,
  ) {
    super(id, width, media);
  }

  static blank(id: PieceId): VideoPiece {
    return new VideoPiece(id, PieceWidth.full, null, "");
  }

  static fromPrimitives(primitives: VideoPiecePrimitives): VideoPiece {
    return new VideoPiece(
      PieceId.of(primitives.id),
      PieceWidth.from(primitives.width),
      primitives.mediaId ? MediaReference.of(primitives.mediaId) : null,
      primitives.caption,
    );
  }

  get caption(): string {
    return this.currentCaption;
  }

  recaption(caption: string): void {
    this.currentCaption = caption;
  }

  accept<Result>(visitor: PieceVisitor<Result>): Result {
    return visitor.visitVideo(this);
  }

  toPrimitives(): VideoPiecePrimitives {
    return {
      type: this.type,
      id: this.id.value,
      width: this.width.value,
      mediaId: this.media?.value ?? null,
      caption: this.currentCaption,
    };
  }
}
