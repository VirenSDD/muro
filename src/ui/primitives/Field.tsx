import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import styles from "./Field.module.css";

interface FieldFrameProps {
  label: string;
  hint?: string;
  controlId: string;
  children: ReactNode;
}

function FieldFrame({ label, hint, controlId, children }: FieldFrameProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={controlId} className={styles.label}>
        {label}
      </label>
      {children}
      {hint && <span className={styles.hint}>{hint}</span>}
    </div>
  );
}

type LabelledProps = { label: string; hint?: string };

export function TextField({ label, hint, ...inputProps }: LabelledProps & InputHTMLAttributes<HTMLInputElement>) {
  const controlId = useId();
  return (
    <FieldFrame label={label} hint={hint} controlId={controlId}>
      <input id={controlId} className={styles.control} {...inputProps} />
    </FieldFrame>
  );
}

export function TextAreaField({
  label,
  hint,
  ...textareaProps
}: LabelledProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const controlId = useId();
  return (
    <FieldFrame label={label} hint={hint} controlId={controlId}>
      <textarea id={controlId} className={styles.control} {...textareaProps} />
    </FieldFrame>
  );
}

export function SelectField({
  label,
  hint,
  options,
  ...selectProps
}: LabelledProps & { options: { value: string; label: string }[] } & SelectHTMLAttributes<HTMLSelectElement>) {
  const controlId = useId();
  return (
    <FieldFrame label={label} hint={hint} controlId={controlId}>
      <select id={controlId} className={styles.control} {...selectProps}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldFrame>
  );
}

export function FormError({ message }: { message?: string | null }) {
  return message ? (
    <p role="alert" className={styles.error}>
      {message}
    </p>
  ) : null;
}
