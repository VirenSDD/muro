import { PostNotFoundError } from "../domain/post/PostErrors";
import type { Post } from "../domain/post/Post";
import { PostId } from "../domain/post/PostId";
import type { PostRepository } from "../domain/post/PostRepository";

export interface PostChangeCommand {
  postId: string;
}

export abstract class PostChange<Command extends PostChangeCommand, Outcome = void> {
  constructor(protected readonly posts: PostRepository) {}

  async execute(command: Command): Promise<Outcome> {
    const post = await this.posts.findById(PostId.of(command.postId));
    if (!post) {
      throw new PostNotFoundError(command.postId);
    }
    const outcome = await this.apply(post, command);
    await this.posts.save(post);
    return outcome;
  }

  protected abstract apply(post: Post, command: Command): Outcome | Promise<Outcome>;
}
