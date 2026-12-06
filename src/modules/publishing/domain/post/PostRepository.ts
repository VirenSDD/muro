import type { Post } from "./Post";
import type { PostId } from "./PostId";
import type { PostSlug } from "./PostSlug";

export interface PostRepository {
  save(post: Post): Promise<void>;
  delete(id: PostId): Promise<void>;
  findById(id: PostId): Promise<Post | null>;
  findBySlug(slug: PostSlug): Promise<Post | null>;
  listPublishedNewestFirst(): Promise<Post[]>;
  listAllNewestFirst(): Promise<Post[]>;
}
