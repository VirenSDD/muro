import { DomainError } from "@/modules/shared/domain/DomainError";

export type MediaKindValue = "image" | "video" | "audio";

export class UnsupportedContentTypeError extends DomainError {
  readonly code = "unsupported_content_type";

  constructor(contentType: string) {
    super(`Files of type "${contentType}" are not supported`);
  }
}

export class MediaTooLargeError extends DomainError {
  readonly code = "media_too_large";

  constructor(kind: MediaKindValue, maximumSizeInBytes: number) {
    super(`A ${kind} file cannot exceed ${Math.round(maximumSizeInBytes / 1_000_000)} MB`);
  }
}

const megabytes = (amount: number) => amount * 1_000_000;

export class MediaKind {
  static readonly image = new MediaKind("image", megabytes(25), [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
  ]);
  static readonly video = new MediaKind("video", megabytes(300), ["video/mp4", "video/quicktime", "video/webm"]);
  static readonly audio = new MediaKind("audio", megabytes(50), [
    "audio/webm",
    "audio/ogg",
    "audio/mpeg",
    "audio/mp4",
    "audio/aac",
    "audio/wav",
  ]);

  private constructor(
    readonly value: MediaKindValue,
    readonly maximumSizeInBytes: number,
    private readonly acceptedContentTypes: readonly string[],
  ) {}

  static all(): MediaKind[] {
    return [MediaKind.image, MediaKind.video, MediaKind.audio];
  }

  static from(value: MediaKindValue): MediaKind {
    return MediaKind.all().find((kind) => kind.value === value) ?? MediaKind.image;
  }

  static forContentType(contentType: string): MediaKind {
    const essence = MediaKind.essenceOf(contentType);
    const kind = MediaKind.all().find((candidate) => candidate.acceptedContentTypes.includes(essence));
    if (!kind) {
      throw new UnsupportedContentTypeError(contentType);
    }
    return kind;
  }

  static essenceOf(contentType: string): string {
    return contentType.split(";")[0].trim().toLowerCase();
  }

  ensureAcceptsSize(sizeInBytes: number): void {
    if (sizeInBytes > this.maximumSizeInBytes) {
      throw new MediaTooLargeError(this.value, this.maximumSizeInBytes);
    }
  }

  acceptedTypes(): readonly string[] {
    return this.acceptedContentTypes;
  }
}
