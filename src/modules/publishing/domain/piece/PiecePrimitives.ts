import type { PieceWidthValue } from "./PieceWidth";

interface BasePiecePrimitives {
  id: string;
  width: PieceWidthValue;
}

export interface TextPiecePrimitives extends BasePiecePrimitives {
  type: "text";
  body: string;
}

export interface ImagePiecePrimitives extends BasePiecePrimitives {
  type: "image";
  mediaId: string | null;
  altText: string;
  caption: string;
}

export interface VideoPiecePrimitives extends BasePiecePrimitives {
  type: "video";
  mediaId: string | null;
  caption: string;
}

export interface AudioPiecePrimitives extends BasePiecePrimitives {
  type: "audio";
  mediaId: string | null;
  title: string;
  durationInSeconds: number | null;
}

export type PiecePrimitives =
  | TextPiecePrimitives
  | ImagePiecePrimitives
  | VideoPiecePrimitives
  | AudioPiecePrimitives;

export type PieceType = PiecePrimitives["type"];
