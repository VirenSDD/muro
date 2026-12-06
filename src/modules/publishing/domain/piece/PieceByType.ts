import type { AudioPiece } from "./AudioPiece";
import type { ImagePiece } from "./ImagePiece";
import type { TextPiece } from "./TextPiece";
import type { VideoPiece } from "./VideoPiece";

export interface PieceByType {
  text: TextPiece;
  image: ImagePiece;
  video: VideoPiece;
  audio: AudioPiece;
}
