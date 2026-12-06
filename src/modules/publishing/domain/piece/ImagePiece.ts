import { MediaPiece } from "./MediaPiece";
import { MediaReference } from "./MediaReference";
import { PieceId } from "./PieceId";
import type { ImagePiecePrimitives } from "./PiecePrimitives";
import type { PieceVisitor } from "./PieceVisitor";
import { PieceWidth } from "./PieceWidth";

export class ImagePiece extends MediaPiece {
  readonly type = "image";
  readonly acceptedMediaKind = "image";

  private constructor(
    id: PieceId,
    width: PieceWidth,
    media: MediaReference | null,
    private currentAltText: string,
    private currentCaption: string,
  ) {
    super(id, width, media);
  }

  static blank(id: PieceId): ImagePiece {
    return new ImagePiece(id, PieceWidth.twoThirds, null, "", "");
  }

  static fromPrimitives(primitives: ImagePiecePrimitives): ImagePiece {
    return new ImagePiece(
      PieceId.of(primitives.id),
      PieceWidth.from(primitives.width),
      primitives.mediaId ? MediaReference.of(primitives.mediaId) : null,
      primitives.altText,
      primitives.caption,
    );
  }

  get altText(): string {
    return this.currentAltText;
  }

  get caption(): string {
    return this.currentCaption;
  }

  describe(altText: string, caption: string): void {
    this.currentAltText = altText;
    this.currentCaption = caption;
  }

  canBeCover(): boolean {
    return this.hasMedia();
  }

  accept<Result>(visitor: PieceVisitor<Result>): Result {
    return visitor.visitImage(this);
  }

  toPrimitives(): ImagePiecePrimitives {
    return {
      type: this.type,
      id: this.id.value,
      width: this.width.value,
      mediaId: this.media?.value ?? null,
      altText: this.currentAltText,
      caption: this.currentCaption,
    };
  }
}
