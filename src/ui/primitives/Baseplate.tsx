import type { ReactNode } from "react";
import styles from "./Baseplate.module.css";

interface BaseplateProps {
  width?: "narrow" | "reading" | "wide";
  centered?: boolean;
  children: ReactNode;
}

export function Baseplate({ width = "wide", centered = false, children }: BaseplateProps) {
  return (
    <div className={styles.baseplate}>
      <main className={[styles.container, styles[width], centered && styles.centered].filter(Boolean).join(" ")}>
        {children}
      </main>
    </div>
  );
}
