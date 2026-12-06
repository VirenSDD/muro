import { DomainError } from "@/modules/shared/domain/DomainError";
import { MediaId } from "./MediaId";
import { MediaKind, type MediaKindValue } from "./MediaKind";

export type MediaStatusValue = "pending" | "ready";

export interface MediaAssetPrimitives {
  id: string;
  kind: MediaKindValue;
  contentType: string;
  sizeInBytes: number;
  storageKey: string;
  status: MediaStatusValue;
  requestedAt: Date;
}

export class InvalidMediaSizeError extends DomainError {
  readonly code = "invalid_media_size";

  constructor(sizeInBytes: number) {
    super(`${sizeInBytes} is not a valid file size`);
  }
}

export class MediaAsset {
  private constructor(
    readonly id: MediaId,
    readonly kind: MediaKind,
    readonly contentType: string,
    readonly sizeInBytes: number,
    readonly storageKey: string,
    private status: MediaStatusValue,
    readonly requestedAt: Date,
  ) {}

  static requestUpload(id: MediaId, contentType: string, sizeInBytes: number, requestedAt: Date): MediaAsset {
    if (!Number.isInteger(sizeInBytes) || sizeInBytes <= 0) {
      throw new InvalidMediaSizeError(sizeInBytes);
    }
    const kind = MediaKind.forContentType(contentType);
    kind.ensureAcceptsSize(sizeInBytes);
    const essence = MediaKind.essenceOf(contentType);
    return new MediaAsset(id, kind, essence, sizeInBytes, `${kind.value}/${id.value}`, "pending", requestedAt);
  }

  static fromPrimitives(primitives: MediaAssetPrimitives): MediaAsset {
    return new MediaAsset(
      MediaId.of(primitives.id),
      MediaKind.from(primitives.kind),
      primitives.contentType,
      primitives.sizeInBytes,
      primitives.storageKey,
      primitives.status,
      primitives.requestedAt,
    );
  }

  isReady(): boolean {
    return this.status === "ready";
  }

  markAsUploaded(): void {
    this.status = "ready";
  }

  toPrimitives(): MediaAssetPrimitives {
    return {
      id: this.id.value,
      kind: this.kind.value,
      contentType: this.contentType,
      sizeInBytes: this.sizeInBytes,
      storageKey: this.storageKey,
      status: this.status,
      requestedAt: this.requestedAt,
    };
  }
}
