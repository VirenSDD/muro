"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { container } from "@/composition/serverContainer";
import type { ActionState } from "../_server/ActionState";
import { failureMessageFor } from "../_server/failureMessages";
import { endSession, requireAuthor, startSession } from "../_server/session";

const text = (form: FormData, field: string) => String(form.get(field) ?? "");

export async function signInAuthor(_previous: ActionState, form: FormData): Promise<ActionState> {
  try {
    const issued = await container().access.signInAuthor.execute({
      email: text(form, "email"),
      password: text(form, "password"),
    });
    await startSession(issued);
  } catch (error) {
    return { error: failureMessageFor(error) };
  }
  redirect("/taller");
}

export async function setUpBlog(_previous: ActionState, form: FormData): Promise<ActionState> {
  try {
    const access = container().access;
    await access.setUpBlog.execute({
      setupToken: text(form, "setupToken"),
      email: text(form, "email"),
      password: text(form, "password"),
      readerPassword: text(form, "readerPassword"),
    });
    await startSession(await access.signInAuthor.execute({ email: text(form, "email"), password: text(form, "password") }));
  } catch (error) {
    return { error: failureMessageFor(error) };
  }
  redirect("/taller");
}

export async function createDraftPost(_previous: ActionState, form: FormData): Promise<ActionState> {
  await requireAuthor();
  let postId: string;
  try {
    ({ postId } = await container().publishing.createDraftPost.execute({ title: text(form, "title") }));
  } catch (error) {
    return { error: failureMessageFor(error) };
  }
  redirect(`/taller/entradas/${postId}`);
}

export interface ReaderPasswordState extends ActionState {
  changed: boolean;
}

export async function changeReaderPassword(_previous: ReaderPasswordState, form: FormData): Promise<ReaderPasswordState> {
  await requireAuthor();
  try {
    await container().access.changeReaderPassword.execute({ newPassword: text(form, "newPassword") });
    revalidatePath("/taller");
    return { error: null, changed: true };
  } catch (error) {
    return { error: failureMessageFor(error), changed: false };
  }
}

export async function signOutAuthor(): Promise<void> {
  await endSession();
  redirect("/taller/acceso");
}
