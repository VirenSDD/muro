"use server";

import { redirect } from "next/navigation";
import { container } from "@/composition/serverContainer";
import type { ActionState } from "../_server/ActionState";
import { failureMessageFor } from "../_server/failureMessages";
import { endSession, startSession } from "../_server/session";

export async function unlockReaderAccess(_previous: ActionState, form: FormData): Promise<ActionState> {
  try {
    const issued = await container().access.unlockReaderAccess.execute({ password: String(form.get("password") ?? "") });
    await startSession(issued);
  } catch (error) {
    return { error: failureMessageFor(error) };
  }
  redirect("/");
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect("/acceso");
}
