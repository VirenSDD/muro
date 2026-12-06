import type { PiecePrimitives } from "../piece/PiecePrimitives";
import type { PostStatusValue } from "./PostStatus";

export interface PostPrimitives {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: PostStatusValue;
  coverPieceId: string | null;
  pieces: PiecePrimitives[];
  createdAt: Date;
  publishedAt: Date | null;
}
