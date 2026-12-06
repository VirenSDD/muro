import type { PieceView } from "@/modules/publishing/application/views/PieceView";
import type { ReactNode } from "react";
import { Brick, BrickSurface } from "../primitives/Brick";
import { PieceContent } from "./PieceContent";
import { pieceAppearance, type PieceWidth } from "./pieceAppearance";
import styles from "./Pieces.module.css";

export const pieceWidthClassName = (width: PieceWidth): string => styles[width];

export function PieceGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}

export function PieceBlock({ piece, position }: { piece: PieceView; position: number }) {
  const appearance = pieceAppearance[piece.type];
  return (
    <Brick tone={appearance.tone} label={`Pieza ${position} · ${appearance.label}`} className={pieceWidthClassName(piece.width)}>
      <BrickSurface>
        <PieceContent piece={piece} />
      </BrickSurface>
    </Brick>
  );
}
