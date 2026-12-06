import type { Post } from "../../domain/post/Post";
import { PostChange, type PostChangeCommand } from "../PostChange";

export class RewritePostExcerpt extends PostChange<PostChangeCommand & { excerpt: string }> {
  protected apply(post: Post, command: { excerpt: string }): void {
    post.rewriteExcerpt(command.excerpt);
  }
}
