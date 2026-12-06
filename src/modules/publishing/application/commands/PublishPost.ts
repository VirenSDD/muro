import type { Clock } from "@/modules/shared/domain/Clock";
import type { Post } from "../../domain/post/Post";
import type { PostRepository } from "../../domain/post/PostRepository";
import { PostChange, type PostChangeCommand } from "../PostChange";

export class PublishPost extends PostChange<PostChangeCommand> {
  constructor(
    posts: PostRepository,
    private readonly clock: Clock,
  ) {
    super(posts);
  }

  protected apply(post: Post): void {
    post.publish(this.clock.now());
  }
}
