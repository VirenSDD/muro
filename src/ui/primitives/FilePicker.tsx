import { useId, type ChangeEvent } from "react";
import buttonStyles from "./Button.module.css";
import styles from "./FilePicker.module.css";

interface FilePickerProps {
  label: string;
  accept: string;
  disabled?: boolean;
  onFile: (file: File) => void;
}

export function FilePicker({ label, accept, disabled, onFile }: FilePickerProps) {
  const inputId = useId();
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      onFile(file);
    }
  };
  return (
    <span className={styles.picker}>
      <input id={inputId} type="file" accept={accept} disabled={disabled} className={styles.input} onChange={handleChange} />
      <label htmlFor={inputId} className={`${buttonStyles.button} ${buttonStyles.secondary} ${buttonStyles.small}`} aria-disabled={disabled}>
        {label}
      </label>
    </span>
  );
}
