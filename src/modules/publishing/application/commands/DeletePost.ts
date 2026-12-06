import { PostId } from "../../domain/post/PostId";
import type { PostRepository } from "../../domain/post/PostRepository";

export class DeletePost {
  constructor(private readonly posts: PostRepository) {}

  async execute(command: { postId: string }): Promise<void> {
    await this.posts.delete(PostId.of(command.postId));
  }
}
