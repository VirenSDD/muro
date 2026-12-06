import { DomainError } from "@/modules/shared/domain/DomainError";
import { MediaPiece } from "./MediaPiece";
import { MediaReference } from "./MediaReference";
import { PieceId } from "./PieceId";
import type { AudioPiecePrimitives } from "./PiecePrimitives";
import type { PieceVisitor } from "./PieceVisitor";
import { PieceWidth } from "./PieceWidth";

export class InvalidAudioDurationError extends DomainError {
  readonly code = "invalid_audio_duration";

  constructor(durationInSeconds: number) {
    super(`${durationInSeconds} is not a valid audio duration`);
  }
}

export class AudioPiece extends MediaPiece {
  readonly type = "audio";
  readonly acceptedMediaKind = "audio";

  private constructor(
    id: PieceId,
    width: PieceWidth,
    media: MediaReference | null,
    private currentTitle: string,
    private currentDurationInSeconds: number | null,
  ) {
    super(id, width, media);
  }

  static blank(id: PieceId): AudioPiece {
    return new AudioPiece(id, PieceWidth.half, null, "", null);
  }

  static fromPrimitives(primitives: AudioPiecePrimitives): AudioPiece {
    return new AudioPiece(
      PieceId.of(primitives.id),
      PieceWidth.from(primitives.width),
      primitives.mediaId ? MediaReference.of(primitives.mediaId) : null,
      primitives.title,
      primitives.durationInSeconds,
    );
  }

  get title(): string {
    return this.currentTitle;
  }

  get durationInSeconds(): number | null {
    return this.currentDurationInSeconds;
  }

  retitle(title: string): void {
    this.currentTitle = title;
  }

  recordDuration(durationInSeconds: number): void {
    if (!Number.isFinite(durationInSeconds) || durationInSeconds <= 0) {
      throw new InvalidAudioDurationError(durationInSeconds);
    }
    this.currentDurationInSeconds = Math.round(durationInSeconds);
  }

  accept<Result>(visitor: PieceVisitor<Result>): Result {
    return visitor.visitAudio(this);
  }

  toPrimitives(): AudioPiecePrimitives {
    return {
      type: this.type,
      id: this.id.value,
      width: this.width.value,
      mediaId: this.media?.value ?? null,
      title: this.currentTitle,
      durationInSeconds: this.currentDurationInSeconds,
    };
  }
}
