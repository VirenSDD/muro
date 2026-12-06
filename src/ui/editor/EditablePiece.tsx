import type { ReactNode } from "react";
import { pieceAppearance, pieceWidthLabels, type PieceType, type PieceWidth } from "../pieces/pieceAppearance";
import { pieceWidthClassName } from "../pieces/PieceGrid";
import { Brick, BrickSurface } from "../primitives/Brick";
import styles from "./Editor.module.css";

interface EditablePieceProps {
  type: PieceType;
  width: PieceWidth;
  position: number;
  isFirst: boolean;
  isLast: boolean;
  isReady: boolean;
  onMoveEarlier: () => void;
  onMoveLater: () => void;
  onResize: (width: PieceWidth) => void;
  onRemove: () => void;
  children: ReactNode;
}

function ArrowIcon({ direction }: { direction: "up" | "down" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d={direction === "up" ? "M12 19V5M6 11l6-6 6 6" : "M12 5v14M6 13l6 6 6-6"} />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function EditablePiece({
  type,
  width,
  position,
  isFirst,
  isLast,
  isReady,
  onMoveEarlier,
  onMoveLater,
  onResize,
  onRemove,
  children,
}: EditablePieceProps) {
  const appearance = pieceAppearance[type];
  const controls = (
    <span className={styles.pieceControls}>
      <select
        aria-label="Ancho de la pieza"
        className={styles.widthSelect}
        value={width}
        onChange={(event) => onResize(event.target.value as PieceWidth)}
      >
        {Object.entries(pieceWidthLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <button type="button" className={styles.iconButton} aria-label="Mover antes" disabled={isFirst} onClick={onMoveEarlier}>
        <ArrowIcon direction="up" />
      </button>
      <button type="button" className={styles.iconButton} aria-label="Mover después" disabled={isLast} onClick={onMoveLater}>
        <ArrowIcon direction="down" />
      </button>
      <button type="button" className={styles.iconButton} aria-label="Quitar pieza" onClick={onRemove}>
        <CloseIcon />
      </button>
    </span>
  );
  return (
    <Brick
      tone={appearance.tone}
      label={`${position} · ${appearance.label}${isReady ? "" : " · incompleta"}`}
      meta={controls}
      className={pieceWidthClassName(width)}
    >
      <BrickSurface className={styles.pieceBody}>{children}</BrickSurface>
    </Brick>
  );
}
