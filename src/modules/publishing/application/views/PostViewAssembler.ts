import type { Post } from "../../domain/post/Post";
import type { MediaUrlResolver } from "../ports/MediaUrlResolver";
import type { PieceView } from "./PieceView";
import { PieceViewBuilder } from "./PieceViewBuilder";
import type { PostDetailsView, PostSummaryView } from "./PostViews";

export class PostViewAssembler {
  constructor(private readonly mediaUrls: MediaUrlResolver) {}

  async summariesOf(posts: Post[]): Promise<PostSummaryView[]> {
    const coverMediaIds = posts.flatMap((post) => post.cover?.referencedMedia() ?? []).map((media) => media.value);
    const urls = await this.mediaUrls.urlsFor(coverMediaIds);
    return posts.map((post) => this.summaryOf(post, urls));
  }

  async detailsOf(post: Post): Promise<PostDetailsView> {
    const mediaIds = post.pieces.flatMap((piece) => piece.referencedMedia()).map((media) => media.value);
    const urls = await this.mediaUrls.urlsFor(mediaIds);
    const pieceViewBuilder = new PieceViewBuilder(urls);
    return {
      ...this.summaryOf(post, urls),
      coverPieceId: post.cover?.id.value ?? null,
      isReadyToPublish: post.isReadyToPublish(),
      pieces: post.pieces.map((piece) => piece.accept<PieceView>(pieceViewBuilder)),
    };
  }

  private summaryOf(post: Post, urls: Map<string, string>): PostSummaryView {
    const leadingPiece = post.cover ?? post.pieces[0] ?? null;
    const coverMedia = post.cover?.referencedMedia()[0];
    return {
      id: post.id.value,
      slug: post.slug.value,
      title: post.title.value,
      excerpt: post.excerpt,
      status: post.isPublished() ? "published" : "draft",
      publishedAt: post.publishedAt?.toISOString() ?? null,
      leadingPieceType: leadingPiece?.type ?? null,
      pieceTypes: post.pieces.map((piece) => piece.type),
      coverUrl: coverMedia ? (urls.get(coverMedia.value) ?? null) : null,
    };
  }
}
