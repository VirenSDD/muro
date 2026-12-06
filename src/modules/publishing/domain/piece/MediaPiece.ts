import { DomainError } from "@/modules/shared/domain/DomainError";
import type { MediaKindValue, MediaReference } from "./MediaReference";
import { Piece } from "./Piece";
import type { PieceId } from "./PieceId";
import type { PieceWidth } from "./PieceWidth";

export class IncompatibleMediaError extends DomainError {
  readonly code = "incompatible_media";

  constructor(expected: MediaKindValue, received: MediaKindValue) {
    super(`This piece holds ${expected} media, not ${received}`);
  }
}

export abstract class MediaPiece extends Piece {
  abstract readonly acceptedMediaKind: MediaKindValue;

  protected constructor(
    id: PieceId,
    width: PieceWidth,
    private attachedMedia: MediaReference | null,
  ) {
    super(id, width);
  }

  get media(): MediaReference | null {
    return this.attachedMedia;
  }

  hasMedia(): boolean {
    return this.attachedMedia !== null;
  }

  attach(media: MediaReference, kind: MediaKindValue): void {
    if (kind !== this.acceptedMediaKind) {
      throw new IncompatibleMediaError(this.acceptedMediaKind, kind);
    }
    this.attachedMedia = media;
  }

  isReadyToPublish(): boolean {
    return this.hasMedia();
  }

  referencedMedia(): MediaReference[] {
    return this.attachedMedia ? [this.attachedMedia] : [];
  }
}
