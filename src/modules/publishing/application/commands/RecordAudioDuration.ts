import { PieceId } from "../../domain/piece/PieceId";
import type { Post } from "../../domain/post/Post";
import { PostChange, type PostChangeCommand } from "../PostChange";

type RecordAudioDurationCommand = PostChangeCommand & { pieceId: string; durationInSeconds: number };

export class RecordAudioDuration extends PostChange<RecordAudioDurationCommand> {
  protected apply(post: Post, command: RecordAudioDurationCommand): void {
    post.pieceOfType(PieceId.of(command.pieceId), "audio").recordDuration(command.durationInSeconds);
  }
}
