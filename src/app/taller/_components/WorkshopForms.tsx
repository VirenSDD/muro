"use client";

import { useActionState } from "react";
import { Button } from "@/ui/primitives/Button";
import { FormError, TextField } from "@/ui/primitives/Field";
import { idleAction } from "../../_server/ActionState";
import { changeReaderPassword, createDraftPost, setUpBlog, signInAuthor } from "../actions";
import styles from "../Workshop.module.css";

export function AuthorSignInForm() {
  const [state, submit, isPending] = useActionState(signInAuthor, idleAction);
  return (
    <form action={submit} className={styles.form}>
      <TextField label="Correo" name="email" type="email" autoComplete="email" required />
      <TextField label="Contraseña" name="password" type="password" autoComplete="current-password" required />
      <FormError message={state.error} />
      <Button type="submit" disabled={isPending}>
        Entrar al taller
      </Button>
    </form>
  );
}

export function SetUpBlogForm() {
  const [state, submit, isPending] = useActionState(setUpBlog, idleAction);
  return (
    <form action={submit} className={styles.form}>
      <TextField
        label="Código de configuración"
        name="setupToken"
        type="password"
        hint="El valor de SETUP_TOKEN del servidor."
        required
      />
      <TextField label="Tu correo" name="email" type="email" autoComplete="email" required />
      <TextField label="Tu contraseña" name="password" type="password" autoComplete="new-password" minLength={10} required />
      <TextField
        label="Contraseña para tus lectores"
        name="readerPassword"
        type="text"
        autoComplete="off"
        minLength={10}
        hint="La compartirás con las personas que quieras invitar."
        required
      />
      <FormError message={state.error} />
      <Button type="submit" disabled={isPending}>
        Montar el blog
      </Button>
    </form>
  );
}

export function NewPostForm() {
  const [state, submit, isPending] = useActionState(createDraftPost, idleAction);
  return (
    <form action={submit} className={styles.form}>
      <TextField label="Título de la nueva entrada" name="title" maxLength={140} required />
      <FormError message={state.error} />
      <Button type="submit" variant="accent" disabled={isPending}>
        Empezar a construir
      </Button>
    </form>
  );
}

export function ReaderPasswordForm() {
  const [state, submit, isPending] = useActionState(changeReaderPassword, { ...idleAction, changed: false });
  return (
    <form action={submit} className={styles.form}>
      <TextField label="Nueva contraseña de lectores" name="newPassword" type="text" autoComplete="off" minLength={10} required />
      <FormError message={state.error} />
      {state.changed && <p className={styles.success}>Contraseña cambiada. Las sesiones anteriores se han cerrado.</p>}
      <Button type="submit" variant="secondary" disabled={isPending}>
        Cambiar contraseña
      </Button>
    </form>
  );
}
