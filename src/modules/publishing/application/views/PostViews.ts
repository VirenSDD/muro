import type { PieceType } from "../../domain/piece/PiecePrimitives";
import type { PostStatusValue } from "../../domain/post/PostStatus";
import type { PieceView } from "./PieceView";

export interface PostSummaryView {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  status: PostStatusValue;
  publishedAt: string | null;
  leadingPieceType: PieceType | null;
  pieceTypes: PieceType[];
  coverUrl: string | null;
}

export interface PostDetailsView extends PostSummaryView {
  coverPieceId: string | null;
  isReadyToPublish: boolean;
  pieces: PieceView[];
}
