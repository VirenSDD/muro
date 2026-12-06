"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { container } from "@/composition/serverContainer";
import type { MediaUploadTicket } from "@/modules/media/application/RequestMediaUpload";
import type { ActionState } from "../../../_server/ActionState";
import { attempt, failureMessageFor } from "../../../_server/failureMessages";
import { requireAuthor } from "../../../_server/session";

type Publishing = ReturnType<typeof container>["publishing"];

const editPost = async (postId: string, change: (publishing: Publishing) => Promise<unknown>): Promise<ActionState> => {
  await requireAuthor();
  const outcome = await attempt(() => change(container().publishing));
  revalidatePath(`/taller/entradas/${postId}`);
  return outcome;
};

export async function renamePost(postId: string, title: string) {
  return editPost(postId, (publishing) => publishing.renamePost.execute({ postId, title: String(title) }));
}

export async function rewritePostExcerpt(postId: string, excerpt: string) {
  return editPost(postId, (publishing) => publishing.rewritePostExcerpt.execute({ postId, excerpt: String(excerpt) }));
}

export async function addPiece(postId: string, type: string) {
  return editPost(postId, (publishing) => publishing.addPiece.execute({ postId, type: String(type) }));
}

export async function removePiece(postId: string, pieceId: string) {
  return editPost(postId, (publishing) => publishing.removePiece.execute({ postId, pieceId }));
}

export async function movePiece(postId: string, pieceId: string, targetPosition: number) {
  return editPost(postId, (publishing) =>
    publishing.movePiece.execute({ postId, pieceId, targetPosition: Number(targetPosition) }),
  );
}

export async function resizePiece(postId: string, pieceId: string, width: string) {
  return editPost(postId, (publishing) => publishing.resizePiece.execute({ postId, pieceId, width: String(width) }));
}

export async function rewriteTextPiece(postId: string, pieceId: string, body: string) {
  return editPost(postId, (publishing) => publishing.rewriteTextPiece.execute({ postId, pieceId, body: String(body) }));
}

export async function describeImagePiece(postId: string, pieceId: string, altText: string, caption: string) {
  return editPost(postId, (publishing) =>
    publishing.describeImagePiece.execute({ postId, pieceId, altText: String(altText), caption: String(caption) }),
  );
}

export async function captionVideoPiece(postId: string, pieceId: string, caption: string) {
  return editPost(postId, (publishing) =>
    publishing.captionVideoPiece.execute({ postId, pieceId, caption: String(caption) }),
  );
}

export async function retitleAudioPiece(postId: string, pieceId: string, title: string) {
  return editPost(postId, (publishing) =>
    publishing.describeAudioPiece.execute({ postId, pieceId, title: String(title) }),
  );
}

export async function chooseCover(postId: string, pieceId: string) {
  return editPost(postId, (publishing) => publishing.choosePostCover.execute({ postId, pieceId }));
}

export async function publishPost(postId: string) {
  return editPost(postId, (publishing) => publishing.publishPost.execute({ postId }));
}

export async function unpublishPost(postId: string) {
  return editPost(postId, (publishing) => publishing.unpublishPost.execute({ postId }));
}

export async function deletePost(postId: string): Promise<void> {
  await requireAuthor();
  await container().publishing.deletePost.execute({ postId });
  redirect("/taller");
}

export async function requestMediaUpload(
  contentType: string,
  sizeInBytes: number,
): Promise<ActionState & { ticket?: MediaUploadTicket }> {
  await requireAuthor();
  try {
    const ticket = await container().media.requestMediaUpload.execute({
      contentType: String(contentType),
      sizeInBytes: Number(sizeInBytes),
    });
    return { error: null, ticket };
  } catch (error) {
    return { error: failureMessageFor(error) };
  }
}

export async function attachUploadedMedia(postId: string, pieceId: string, mediaId: string, durationInSeconds?: number) {
  return editPost(postId, async (publishing) => {
    await container().media.confirmMediaUpload.execute({ mediaId });
    await publishing.attachMediaToPiece.execute({ postId, pieceId, mediaId });
    if (durationInSeconds !== undefined) {
      await publishing.recordAudioDuration.execute({ postId, pieceId, durationInSeconds: Number(durationInSeconds) });
    }
  });
}
