"use client";

import { useActionState } from "react";
import { Button } from "@/ui/primitives/Button";
import { FormError, TextField } from "@/ui/primitives/Field";
import { idleAction } from "../_server/ActionState";
import { unlockReaderAccess } from "./actions";

export function ReaderGateForm() {
  const [state, submit, isPending] = useActionState(unlockReaderAccess, idleAction);
  return (
    <form action={submit}>
      <TextField label="Contraseña de lector" name="password" type="password" autoComplete="current-password" required />
      <FormError message={state.error} />
      <Button type="submit" disabled={isPending}>
        {isPending ? "Encajando…" : "Encajar y entrar"}
      </Button>
    </form>
  );
}
