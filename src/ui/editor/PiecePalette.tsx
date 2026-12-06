import { pieceAppearance, pieceTypes, type PieceType } from "../pieces/pieceAppearance";
import { Brick } from "../primitives/Brick";
import styles from "./Editor.module.css";

export function PiecePalette({ onAdd, disabled }: { onAdd: (type: PieceType) => void; disabled?: boolean }) {
  return (
    <>
      <div>
        <h2 className={styles.panelTitle}>Caja de piezas</h2>
        <p className={styles.panelHint}>Pulsa una pieza para encajarla al final de la entrada.</p>
      </div>
      {pieceTypes.map((type) => (
        <Brick key={type} tone={pieceAppearance[type].tone}>
          <button type="button" className={styles.paletteButton} disabled={disabled} onClick={() => onAdd(type)}>
            <span>
              {pieceAppearance[type].label}
              <span className={styles.paletteDescription}>{pieceAppearance[type].description}</span>
            </span>
          </button>
        </Brick>
      ))}
    </>
  );
}
