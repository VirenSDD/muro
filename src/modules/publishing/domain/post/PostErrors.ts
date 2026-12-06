import { DomainError } from "@/modules/shared/domain/DomainError";

export class PostNotFoundError extends DomainError {
  readonly code = "post_not_found";

  constructor(reference: string) {
    super(`No post found for "${reference}"`);
  }
}

export class PieceNotFoundError extends DomainError {
  readonly code = "piece_not_found";

  constructor(pieceId: string) {
    super(`No piece "${pieceId}" in this post`);
  }
}

export class PieceTypeMismatchError extends DomainError {
  readonly code = "piece_type_mismatch";

  constructor(pieceId: string, expectedType: string) {
    super(`Piece "${pieceId}" is not a ${expectedType} piece`);
  }
}

export class PostNotReadyToPublishError extends DomainError {
  readonly code = "post_not_ready_to_publish";

  constructor() {
    super("A post needs at least one piece and every piece must be complete before publishing");
  }
}

export class InvalidCoverError extends DomainError {
  readonly code = "invalid_cover";

  constructor(pieceId: string) {
    super(`Piece "${pieceId}" cannot be used as cover`);
  }
}

export class PiecePositionOutOfRangeError extends DomainError {
  readonly code = "piece_position_out_of_range";

  constructor(position: number) {
    super(`Position ${position} is outside this post`);
  }
}
