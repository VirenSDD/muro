import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "accent" | "secondary" | "inverted" | "ghost";

interface ButtonAppearance {
  variant?: ButtonVariant;
  size?: "regular" | "small";
}

const classNameFor = ({ variant = "primary", size = "regular" }: ButtonAppearance, extra?: string) =>
  [styles.button, styles[variant], size === "small" && styles.small, extra].filter(Boolean).join(" ");

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...buttonProps
}: ButtonAppearance & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={classNameFor({ variant, size }, className)} {...buttonProps} />;
}

export function LinkButton({
  href,
  variant,
  size,
  children,
}: ButtonAppearance & { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={classNameFor({ variant, size })}>
      {children}
    </Link>
  );
}
