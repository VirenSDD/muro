import { formatPercentage } from "../format";
import { Button } from "../primitives/Button";
import styles from "./UploadProgress.module.css";

type BusyPhase = "compressing" | "uploading";

interface UploadProgressProps {
  phase: BusyPhase | "idle";
  compressedFraction: number | null;
  onCancel: () => void;
}

const phaseWording: Record<BusyPhase, string> = {
  compressing: "Reduciendo el tamaño",
  uploading: "Subiendo",
};

export function UploadProgress({ phase, compressedFraction, onCancel }: UploadProgressProps) {
  if (phase === "idle") {
    return null;
  }
  const measuredFraction = phase === "compressing" ? compressedFraction : null;
  return (
    <div className={styles.progress} role="status">
      <div className={styles.summary}>
        <span>
          {phaseWording[phase]}…{measuredFraction !== null && ` ${formatPercentage(measuredFraction)}`}
        </span>
        <Button variant="ghost" size="small" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
      <progress className={styles.bar} max={1} value={measuredFraction ?? undefined} />
    </div>
  );
}
