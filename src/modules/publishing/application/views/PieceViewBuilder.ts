import type { AudioPiece } from "../../domain/piece/AudioPiece";
import type { ImagePiece } from "../../domain/piece/ImagePiece";
import type { MediaPiece } from "../../domain/piece/MediaPiece";
import type { PieceVisitor } from "../../domain/piece/PieceVisitor";
import type { TextPiece } from "../../domain/piece/TextPiece";
import type { VideoPiece } from "../../domain/piece/VideoPiece";
import type { AudioPieceView, ImagePieceView, PieceView, TextPieceView, VideoPieceView } from "./PieceView";

export class PieceViewBuilder implements PieceVisitor<PieceView> {
  constructor(private readonly mediaUrls: Map<string, string>) {}

  visitText(piece: TextPiece): TextPieceView {
    return {
      id: piece.id.value,
      type: piece.type,
      width: piece.width.value,
      isReadyToPublish: piece.isReadyToPublish(),
      body: piece.body,
      paragraphs: piece.paragraphs(),
    };
  }

  visitImage(piece: ImagePiece): ImagePieceView {
    return {
      ...this.mediaFieldsOf(piece),
      type: piece.type,
      imageUrl: this.urlOf(piece),
      altText: piece.altText,
      caption: piece.caption,
    };
  }

  visitVideo(piece: VideoPiece): VideoPieceView {
    return {
      ...this.mediaFieldsOf(piece),
      type: piece.type,
      videoUrl: this.urlOf(piece),
      caption: piece.caption,
    };
  }

  visitAudio(piece: AudioPiece): AudioPieceView {
    return {
      ...this.mediaFieldsOf(piece),
      type: piece.type,
      audioUrl: this.urlOf(piece),
      title: piece.title,
      durationInSeconds: piece.durationInSeconds,
    };
  }

  private mediaFieldsOf(piece: MediaPiece) {
    return {
      id: piece.id.value,
      width: piece.width.value,
      isReadyToPublish: piece.isReadyToPublish(),
      mediaId: piece.media?.value ?? null,
    };
  }

  private urlOf(piece: MediaPiece): string | null {
    return piece.media ? (this.mediaUrls.get(piece.media.value) ?? null) : null;
  }
}
