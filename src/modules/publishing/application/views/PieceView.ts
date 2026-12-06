import type { PieceType } from "../../domain/piece/PiecePrimitives";
import type { PieceWidthValue } from "../../domain/piece/PieceWidth";

interface BasePieceView {
  id: string;
  type: PieceType;
  width: PieceWidthValue;
  isReadyToPublish: boolean;
}

export interface TextPieceView extends BasePieceView {
  type: "text";
  body: string;
  paragraphs: string[];
}

export interface ImagePieceView extends BasePieceView {
  type: "image";
  mediaId: string | null;
  imageUrl: string | null;
  altText: string;
  caption: string;
}

export interface VideoPieceView extends BasePieceView {
  type: "video";
  mediaId: string | null;
  videoUrl: string | null;
  caption: string;
}

export interface AudioPieceView extends BasePieceView {
  type: "audio";
  mediaId: string | null;
  audioUrl: string | null;
  title: string;
  durationInSeconds: number | null;
}

export type PieceView = TextPieceView | ImagePieceView | VideoPieceView | AudioPieceView;
