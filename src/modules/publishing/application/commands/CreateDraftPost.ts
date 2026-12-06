import type { Clock } from "@/modules/shared/domain/Clock";
import type { IdentifierGenerator } from "@/modules/shared/domain/IdentifierGenerator";
import { Post } from "../../domain/post/Post";
import { PostId } from "../../domain/post/PostId";
import type { PostRepository } from "../../domain/post/PostRepository";
import { PostTitle } from "../../domain/post/PostTitle";
import type { UniqueSlugAllocator } from "../UniqueSlugAllocator";

export class CreateDraftPost {
  constructor(
    private readonly posts: PostRepository,
    private readonly slugs: UniqueSlugAllocator,
    private readonly identifiers: IdentifierGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(command: { title: string }): Promise<{ postId: string }> {
    const title = PostTitle.of(command.title);
    const post = Post.draft(PostId.of(this.identifiers.next()), title, await this.slugs.allocateFor(title), this.clock.now());
    await this.posts.save(post);
    return { postId: post.id.value };
  }
}
