import { InMemoryStore } from "@/modules/shared/infrastructure/InMemoryStore";
import { Post } from "../domain/post/Post";
import type { PostId } from "../domain/post/PostId";
import type { PostPrimitives } from "../domain/post/PostPrimitives";
import type { PostRepository } from "../domain/post/PostRepository";
import type { PostSlug } from "../domain/post/PostSlug";

export class InMemoryPostRepository implements PostRepository {
  private readonly store = new InMemoryStore<PostPrimitives>();

  async save(post: Post): Promise<void> {
    this.store.put(post.id.value, post.toPrimitives());
  }

  async delete(id: PostId): Promise<void> {
    this.store.remove(id.value);
  }

  async findById(id: PostId): Promise<Post | null> {
    const primitives = this.store.get(id.value);
    return primitives ? Post.fromPrimitives(primitives) : null;
  }

  async findBySlug(slug: PostSlug): Promise<Post | null> {
    const primitives = this.store.all().find((post) => post.slug === slug.value);
    return primitives ? Post.fromPrimitives(primitives) : null;
  }

  async listPublishedNewestFirst(): Promise<Post[]> {
    return this.store
      .all()
      .filter((post) => post.status === "published")
      .sort((first, second) => (second.publishedAt?.getTime() ?? 0) - (first.publishedAt?.getTime() ?? 0))
      .map((primitives) => Post.fromPrimitives(primitives));
  }

  async listAllNewestFirst(): Promise<Post[]> {
    return this.store
      .all()
      .sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime())
      .map((primitives) => Post.fromPrimitives(primitives));
  }
}
