import type { CSSProperties } from "react";
import type { MediaKindUsageView, StorageUsageView } from "@/modules/media/application/views/StorageUsageView";
import { formatFileSize, formatPercentage } from "../format";
import styles from "./StorageMeter.module.css";

type MediaKind = MediaKindUsageView["kind"];

const kindWording: Record<MediaKind, { one: string; many: string; limit: string }> = {
  image: { one: "foto", many: "fotos", limit: "Cada foto" },
  video: { one: "vídeo", many: "vídeos", limit: "Cada vídeo" },
  audio: {
    one: "nota de voz",
    many: "notas de voz",
    limit: "Cada nota de voz",
  },
};

const pressureNotices: Record<StorageUsageView["pressure"], string | null> = {
  comfortable: null,
  tight: "Queda poco espacio. Pronto no cabrán más archivos.",
  full: "No queda espacio: no se pueden subir más archivos.",
};

const countOf = (kind: MediaKindUsageView): string =>
  `${kind.fileCount} ${kind.fileCount === 1 ? kindWording[kind.kind].one : kindWording[kind.kind].many}`;

const shareOf = (fraction: number) => ({ "--share": `${fraction * 100}%` }) as CSSProperties;

export function StorageMeter({ usage }: { usage: StorageUsageView }) {
  const notice = pressureNotices[usage.pressure];
  return (
    <div className={`${styles.meter} ${styles[usage.pressure]}`}>
      <p className={styles.total}>
        <strong className={styles.used}>{formatFileSize(usage.usedBytes)}</strong>
        <span>
          de {formatFileSize(usage.allowanceBytes)} · {formatPercentage(usage.usedFraction)}
        </span>
      </p>
      <div
        className={styles.track}
        role="progressbar"
        aria-label="Espacio ocupado"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(usage.usedFraction * 100)}
        aria-valuetext={`${formatFileSize(usage.usedBytes)} de ${formatFileSize(usage.allowanceBytes)}`}
      >
        {usage.kinds
          .filter((kind) => kind.fileCount > 0)
          .map((kind) => (
            <span
              key={kind.kind}
              className={`${styles.segment} ${styles[kind.kind]}`}
              style={shareOf(kind.shareOfAllowance)}
            />
          ))}
      </div>
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
      <ul className={styles.kinds}>
        {usage.kinds.map((kind) => (
          <li key={kind.kind} className={styles.kind}>
            <span className={`${styles.swatch} ${styles[kind.kind]}`} aria-hidden="true" />
            <span className={styles.count}>{countOf(kind)}</span>
            <span className={styles.size}>{formatFileSize(kind.usedBytes)}</span>
          </li>
        ))}
      </ul>
      <p className={styles.remaining}>Te quedan {formatFileSize(usage.remainingBytes)} libres.</p>
      <dl className={styles.limits}>
        <dt className={styles.limitsTitle}>Tamaño máximo por archivo</dt>
        {usage.kinds.map((kind) => (
          <dd key={kind.kind} className={styles.limit}>
            <span>{kindWording[kind.kind].limit}</span>
            <span>{formatFileSize(kind.largestFileAllowedInBytes)}</span>
          </dd>
        ))}
      </dl>
    </div>
  );
}
