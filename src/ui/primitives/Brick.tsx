import type { ReactNode } from "react";
import styles from "./Brick.module.css";

export type BrickTone = "text" | "image" | "video" | "audio" | "ink";

interface BrickProps {
  tone: BrickTone;
  as?: "div" | "article" | "section" | "li";
  label?: ReactNode;
  meta?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Brick({ tone, as: Element = "div", label, meta, className, children }: BrickProps) {
  const hasHeader = label !== undefined || meta !== undefined;
  return (
    <Element className={[styles.brick, styles[tone], className].filter(Boolean).join(" ")}>
      {hasHeader && (
        <div className={styles.header}>
          <span>{label}</span>
          {meta !== undefined && <span>{meta}</span>}
        </div>
      )}
      {children}
    </Element>
  );
}

export function BrickSurface({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={[styles.surface, className].filter(Boolean).join(" ")}>{children}</div>;
}
