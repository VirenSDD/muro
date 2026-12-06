import { PostId } from "../../domain/post/PostId";
import type { PostRepository } from "../../domain/post/PostRepository";
import type { PostViewAssembler } from "../views/PostViewAssembler";
import type { PostDetailsView } from "../views/PostViews";

export class FindPostForEditing {
  constructor(
    private readonly posts: PostRepository,
    private readonly views: PostViewAssembler,
  ) {}

  async execute(query: { postId: string }): Promise<PostDetailsView | null> {
    const post = await this.posts.findById(PostId.of(query.postId));
    return post ? this.views.detailsOf(post) : null;
  }
}
