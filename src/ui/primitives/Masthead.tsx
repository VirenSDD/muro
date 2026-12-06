import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Masthead.module.css";

interface MastheadProps {
  name: string;
  tagline: string;
  href: string;
  actions?: ReactNode;
}

export function Masthead({ name, tagline, href, actions }: MastheadProps) {
  return (
    <header className={styles.masthead}>
      <Link href={href} className={styles.identity}>
        <span className={styles.logo} aria-hidden="true" />
        <span>
          <span className={styles.name}>{name}</span>
          <span className={styles.tagline}>{tagline}</span>
        </span>
      </Link>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
