import type { PostId } from "../domain/post/PostId";
import type { PostRepository } from "../domain/post/PostRepository";
import { PostSlug } from "../domain/post/PostSlug";
import type { PostTitle } from "../domain/post/PostTitle";

export class UniqueSlugAllocator {
  constructor(private readonly posts: PostRepository) {}

  async allocateFor(title: PostTitle, owner?: PostId): Promise<PostSlug> {
    const base = PostSlug.fromTitle(title);
    let candidate = base;
    for (let suffix = 2; await this.isTakenByAnotherPost(candidate, owner); suffix += 1) {
      candidate = base.withSuffix(suffix);
    }
    return candidate;
  }

  private async isTakenByAnotherPost(slug: PostSlug, owner?: PostId): Promise<boolean> {
    const existing = await this.posts.findBySlug(slug);
    return existing !== null && !(owner && existing.id.equals(owner));
  }
}
