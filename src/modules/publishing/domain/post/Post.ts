import { MediaPiece } from "../piece/MediaPiece";
import type { Piece } from "../piece/Piece";
import type { PieceByType } from "../piece/PieceByType";
import { PieceFactory } from "../piece/PieceFactory";
import { PieceId } from "../piece/PieceId";
import type { PieceType } from "../piece/PiecePrimitives";
import type { PieceWidth } from "../piece/PieceWidth";
import {
  InvalidCoverError,
  PieceNotFoundError,
  PiecePositionOutOfRangeError,
  PieceTypeMismatchError,
  PostNotReadyToPublishError,
} from "./PostErrors";
import { PostId } from "./PostId";
import type { PostPrimitives } from "./PostPrimitives";
import { PostSlug } from "./PostSlug";
import { PostStatus } from "./PostStatus";
import { PostTitle } from "./PostTitle";

export class Post {
  private constructor(
    readonly id: PostId,
    private currentTitle: PostTitle,
    private currentSlug: PostSlug,
    private currentExcerpt: string,
    private status: PostStatus,
    private coverPieceId: PieceId | null,
    private readonly orderedPieces: Piece[],
    readonly createdAt: Date,
    private firstPublishedAt: Date | null,
  ) {}

  static draft(id: PostId, title: PostTitle, slug: PostSlug, createdAt: Date): Post {
    return new Post(id, title, slug, "", PostStatus.draft, null, [], createdAt, null);
  }

  static fromPrimitives(primitives: PostPrimitives): Post {
    return new Post(
      PostId.of(primitives.id),
      PostTitle.of(primitives.title),
      PostSlug.of(primitives.slug),
      primitives.excerpt,
      PostStatus.from(primitives.status),
      primitives.coverPieceId ? PieceId.of(primitives.coverPieceId) : null,
      primitives.pieces.map((piece) => PieceFactory.fromPrimitives(piece)),
      primitives.createdAt,
      primitives.publishedAt,
    );
  }

  get title(): PostTitle {
    return this.currentTitle;
  }

  get slug(): PostSlug {
    return this.currentSlug;
  }

  get excerpt(): string {
    return this.currentExcerpt;
  }

  get publishedAt(): Date | null {
    return this.firstPublishedAt;
  }

  get pieces(): readonly Piece[] {
    return this.orderedPieces;
  }

  get cover(): Piece | null {
    return this.coverPieceId ? this.pieceById(this.coverPieceId) : null;
  }

  isPublished(): boolean {
    return this.status.isPublished();
  }

  rename(title: PostTitle, slug: PostSlug): void {
    this.currentTitle = title;
    this.currentSlug = slug;
  }

  rewriteExcerpt(excerpt: string): void {
    this.currentExcerpt = excerpt.trim();
  }

  addPiece(piece: Piece): void {
    this.orderedPieces.push(piece);
  }

  removePiece(pieceId: PieceId): void {
    this.orderedPieces.splice(this.positionOf(pieceId), 1);
    if (this.coverPieceId?.equals(pieceId)) {
      this.coverPieceId = null;
    }
  }

  movePiece(pieceId: PieceId, targetPosition: number): void {
    if (!Number.isInteger(targetPosition) || targetPosition < 0 || targetPosition >= this.orderedPieces.length) {
      throw new PiecePositionOutOfRangeError(targetPosition);
    }
    const [piece] = this.orderedPieces.splice(this.positionOf(pieceId), 1);
    this.orderedPieces.splice(targetPosition, 0, piece);
  }

  resizePiece(pieceId: PieceId, width: PieceWidth): void {
    this.pieceById(pieceId).resizeTo(width);
  }

  chooseCover(pieceId: PieceId): void {
    if (!this.pieceById(pieceId).canBeCover()) {
      throw new InvalidCoverError(pieceId.value);
    }
    this.coverPieceId = pieceId;
  }

  pieceById(pieceId: PieceId): Piece {
    return this.orderedPieces[this.positionOf(pieceId)];
  }

  pieceOfType<Type extends PieceType>(pieceId: PieceId, type: Type): PieceByType[Type] {
    const piece = this.pieceById(pieceId);
    if (piece.type !== type) {
      throw new PieceTypeMismatchError(pieceId.value, type);
    }
    return piece as PieceByType[Type];
  }

  mediaPieceById(pieceId: PieceId): MediaPiece {
    const piece = this.pieceById(pieceId);
    if (!(piece instanceof MediaPiece)) {
      throw new PieceTypeMismatchError(pieceId.value, "media");
    }
    return piece;
  }

  isReadyToPublish(): boolean {
    return this.orderedPieces.length > 0 && this.orderedPieces.every((piece) => piece.isReadyToPublish());
  }

  publish(now: Date): void {
    if (!this.isReadyToPublish()) {
      throw new PostNotReadyToPublishError();
    }
    this.status = PostStatus.published;
    this.firstPublishedAt ??= now;
  }

  unpublish(): void {
    this.status = PostStatus.draft;
  }

  toPrimitives(): PostPrimitives {
    return {
      id: this.id.value,
      title: this.currentTitle.value,
      slug: this.currentSlug.value,
      excerpt: this.currentExcerpt,
      status: this.status.value,
      coverPieceId: this.coverPieceId?.value ?? null,
      pieces: this.orderedPieces.map((piece) => piece.toPrimitives()),
      createdAt: this.createdAt,
      publishedAt: this.firstPublishedAt,
    };
  }

  private positionOf(pieceId: PieceId): number {
    const position = this.orderedPieces.findIndex((piece) => piece.id.equals(pieceId));
    if (position === -1) {
      throw new PieceNotFoundError(pieceId.value);
    }
    return position;
  }
}
