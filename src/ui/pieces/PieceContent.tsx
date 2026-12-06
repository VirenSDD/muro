import type {
  AudioPieceView,
  ImagePieceView,
  PieceView,
  TextPieceView,
  VideoPieceView,
} from "@/modules/publishing/application/views/PieceView";
import type { ReactNode } from "react";
import { formatDuration } from "../format";
import type { PieceType } from "./pieceAppearance";
import styles from "./Pieces.module.css";

function MissingMedia({ label }: { label: string }) {
  return <div className={styles.missing}>{label}</div>;
}

function TextPieceContent({ piece }: { piece: TextPieceView }) {
  return (
    <div className={styles.text}>
      {piece.paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}

function ImagePieceContent({ piece }: { piece: ImagePieceView }) {
  return (
    <figure className={styles.figure}>
      {piece.imageUrl ? (
        <img className={styles.image} src={piece.imageUrl} alt={piece.altText} loading="lazy" />
      ) : (
        <MissingMedia label="Foto pendiente" />
      )}
      {piece.caption && <figcaption className={styles.caption}>{piece.caption}</figcaption>}
    </figure>
  );
}

function VideoPieceContent({ piece }: { piece: VideoPieceView }) {
  return (
    <figure className={styles.figure}>
      {piece.videoUrl ? (
        <video className={styles.video} src={piece.videoUrl} controls playsInline preload="metadata" />
      ) : (
        <MissingMedia label="Vídeo pendiente" />
      )}
      {piece.caption && <figcaption className={styles.caption}>{piece.caption}</figcaption>}
    </figure>
  );
}

function AudioPieceContent({ piece }: { piece: AudioPieceView }) {
  return (
    <div className={styles.audio}>
      {piece.title && <p className={styles.audioTitle}>{piece.title}</p>}
      {piece.audioUrl ? (
        <audio src={piece.audioUrl} controls preload="metadata" />
      ) : (
        <MissingMedia label="Nota de voz pendiente" />
      )}
      {piece.durationInSeconds !== null && (
        <div className={styles.audioMeta}>
          <span>Duración</span>
          <span>{formatDuration(piece.durationInSeconds)}</span>
        </div>
      )}
    </div>
  );
}

type ContentRenderers = { [Type in PieceType]: (piece: Extract<PieceView, { type: Type }>) => ReactNode };

const contentRenderers: ContentRenderers = {
  text: (piece) => <TextPieceContent piece={piece} />,
  image: (piece) => <ImagePieceContent piece={piece} />,
  video: (piece) => <VideoPieceContent piece={piece} />,
  audio: (piece) => <AudioPieceContent piece={piece} />,
};

export function PieceContent({ piece }: { piece: PieceView }) {
  const render = contentRenderers[piece.type] as (piece: PieceView) => ReactNode;
  return render(piece);
}
