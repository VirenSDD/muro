import { DomainError } from "@/modules/shared/domain/DomainError";

export class MediaNotFoundError extends DomainError {
  readonly code = "media_not_found";

  constructor(mediaId: string) {
    super(`No media found for "${mediaId}"`);
  }
}

export class MediaNotUploadedError extends DomainError {
  readonly code = "media_not_uploaded";

  constructor(mediaId: string) {
    super(`Media "${mediaId}" has not reached storage yet`);
  }
}
