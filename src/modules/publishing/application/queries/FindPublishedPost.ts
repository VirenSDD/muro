import { PostSlug } from "../../domain/post/PostSlug";
import type { PostRepository } from "../../domain/post/PostRepository";
import type { PostViewAssembler } from "../views/PostViewAssembler";
import type { PostDetailsView } from "../views/PostViews";

export class FindPublishedPost {
  constructor(
    private readonly posts: PostRepository,
    private readonly views: PostViewAssembler,
  ) {}

  async execute(query: { slug: string }): Promise<PostDetailsView | null> {
    if (!PostSlug.isValid(query.slug)) {
      return null;
    }
    const post = await this.posts.findBySlug(PostSlug.of(query.slug));
    return post?.isPublished() ? this.views.detailsOf(post) : null;
  }
}
