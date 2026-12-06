import type { PostRepository } from "../../domain/post/PostRepository";
import type { PostViewAssembler } from "../views/PostViewAssembler";
import type { PostSummaryView } from "../views/PostViews";

export class ListPublishedPosts {
  constructor(
    private readonly posts: PostRepository,
    private readonly views: PostViewAssembler,
  ) {}

  async execute(): Promise<PostSummaryView[]> {
    return this.views.summariesOf(await this.posts.listPublishedNewestFirst());
  }
}
