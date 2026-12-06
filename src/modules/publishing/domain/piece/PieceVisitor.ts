import type { AudioPiece } from "./AudioPiece";
import type { ImagePiece } from "./ImagePiece";
import type { TextPiece } from "./TextPiece";
import type { VideoPiece } from "./VideoPiece";

export interface PieceVisitor<Result> {
  visitText(piece: TextPiece): Result;
  visitImage(piece: ImagePiece): Result;
  visitVideo(piece: VideoPiece): Result;
  visitAudio(piece: AudioPiece): Result;
}
