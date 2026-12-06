"use client";

import { useState } from "react";
import type { ActionState } from "../../../../_server/ActionState";
import { attachUploadedMedia, requestMediaUpload } from "../actions";
import { useEditorActions } from "./EditorActions";

const uploadFailedMessage = "La subida del archivo ha fallado. Revisa tu conexión e inténtalo de nuevo.";

const uploadToStorage = async (file: Blob, contentType: string): Promise<ActionState & { mediaId?: string }> => {
  const { ticket, error } = await requestMediaUpload(contentType, file.size);
  if (!ticket) {
    return { error };
  }
  try {
    const response = await fetch(ticket.upload.url, { method: ticket.upload.method, headers: ticket.upload.headers, body: file });
    return response.ok ? { error: null, mediaId: ticket.mediaId } : { error: uploadFailedMessage };
  } catch {
    return { error: uploadFailedMessage };
  }
};

export function useMediaUpload(pieceId: string) {
  const { postId, run } = useEditorActions();
  const [isUploading, setIsUploading] = useState(false);

  const upload = async (file: Blob, durationInSeconds?: number) => {
    setIsUploading(true);
    try {
      await run(async () => {
        const uploaded = await uploadToStorage(file, file.type || "application/octet-stream");
        if (!uploaded.mediaId) {
          return uploaded;
        }
        return attachUploadedMedia(postId, pieceId, uploaded.mediaId, durationInSeconds);
      });
    } finally {
      setIsUploading(false);
    }
  };

  return { upload, isUploading };
}
