import type { ReactNode } from "react";
import styles from "./Editor.module.css";

interface EditorShellProps {
  title: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  palette?: ReactNode;
  sidebar?: ReactNode;
  children: ReactNode;
}

export function EditorShell({ title, status, actions, palette, sidebar, children }: EditorShellProps) {
  return (
    <div className={styles.shell}>
      <header className={styles.topBar}>
        <div className={styles.topBarTitle}>
          {title}
          {status && <span className={styles.topBarStatus}>{status}</span>}
        </div>
        {actions && <div className={styles.topBarActions}>{actions}</div>}
      </header>
      <div className={styles.workspace}>
        {palette && <aside className={`${styles.panel} ${styles.palette}`}>{palette}</aside>}
        <section className={styles.board}>{children}</section>
        {sidebar && <aside className={styles.sidebar}>{sidebar}</aside>}
      </div>
    </div>
  );
}

export function EditorPanel({ title, hint, children }: { title: string; hint?: string; children?: ReactNode }) {
  return (
    <div className={`${styles.panel} ${styles.stack}`}>
      <div>
        <h2 className={styles.panelTitle}>{title}</h2>
        {hint && <p className={styles.panelHint}>{hint}</p>}
      </div>
      {children}
    </div>
  );
}

export const editorStyles = styles;
