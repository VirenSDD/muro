import type { Post } from "../../domain/post/Post";
import { PostChange, type PostChangeCommand } from "../PostChange";

export class UnpublishPost extends PostChange<PostChangeCommand> {
  protected apply(post: Post): void {
    post.unpublish();
  }
}
