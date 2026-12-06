import type { PieceView } from "@/modules/publishing/application/views/PieceView";
import type { BrickTone } from "../primitives/Brick";

export type PieceType = PieceView["type"];
export type PieceWidth = PieceView["width"];

interface PieceAppearance {
  label: string;
  pluralLabel: string;
  description: string;
  tone: BrickTone;
}

export const pieceAppearance: Record<PieceType, PieceAppearance> = {
  text: { label: "Texto", pluralLabel: "Texto", description: "Párrafos, citas, ideas", tone: "text" },
  image: { label: "Foto", pluralLabel: "Fotos", description: "Una imagen con pie", tone: "image" },
  video: { label: "Vídeo", pluralLabel: "Vídeo", description: "Grabado con el móvil", tone: "video" },
  audio: { label: "Nota de voz", pluralLabel: "Voz", description: "Graba o sube un audio", tone: "audio" },
};

export const pieceTypes = Object.keys(pieceAppearance) as PieceType[];

export const pieceWidthLabels: Record<PieceWidth, string> = {
  third: "Un tercio",
  half: "La mitad",
  "two-thirds": "Dos tercios",
  full: "Ancho completo",
};
