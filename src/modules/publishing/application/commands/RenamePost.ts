import type { Post } from "../../domain/post/Post";
import type { PostRepository } from "../../domain/post/PostRepository";
import { PostTitle } from "../../domain/post/PostTitle";
import { PostChange, type PostChangeCommand } from "../PostChange";
import type { UniqueSlugAllocator } from "../UniqueSlugAllocator";

export class RenamePost extends PostChange<PostChangeCommand & { title: string }> {
  constructor(
    posts: PostRepository,
    private readonly slugs: UniqueSlugAllocator,
  ) {
    super(posts);
  }

  protected async apply(post: Post, command: { title: string }): Promise<void> {
    const title = PostTitle.of(command.title);
    post.rename(title, await this.slugs.allocateFor(title, post.id));
  }
}
